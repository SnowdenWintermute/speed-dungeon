import {
  GameServer,
  InMemoryConnectionEndpointServerRegistry,
  ClientRemoteConnectionEndpointFactory,
  invariant,
  LobbyServer,
  QUERY_PARAMS,
  urlWithQueryParams,
  Deferred,
  CharacterControlScheme,
  retryWithExponentialBackoff,
  GameServerName,
} from "@speed-dungeon/common";
import { makeAutoObservable } from "mobx";
import { ClientApplication } from "..";
import { ConnectionStatus } from "../ui/connection-status";
import { LobbyClient } from "../clients/lobby";
import {
  LOCAL_OFFLINE_LOBBY_SERVER_URL,
  createOfflineLocalServers,
} from "./create-offline-servers";
import { GameClient } from "../clients/game";
import {
  GAME_SERVER_TRANSITION_TIMEOUT_MS,
  RECONNECT_ATTEMPT_TIMEOUT_MS,
  RECONNECT_BASE_DELAY_MS,
  RECONNECT_MAX_ATTEMPTS,
} from "../consts";

export enum ConnectionMode {
  Initializing,
  Online,
  Offline,
}

// @TODO
// - save preferredMode in abstract persistent device storage
// - default to preferredMode on app startup
// - default to preferredMode new lobby connection on leaving game
// - fallback to offline if connection fails to online
// - fallback to online if offline has incomplete assets cached
// - fallback to error state if neither offline nor online modes are valid
// - cache last asset manifest
// - on start in offline mode, check cached asset manifest

export class ConnectionTopology {
  private _mode = ConnectionMode.Initializing;
  private _preferredMode = ConnectionMode.Online;
  readonly transitionToGameServer = new Deferred("transitionToGameServer");
  readonly waitForReconnectionInstructions = new Deferred("waitForReconnectionInstructions");
  readonly transitionToLobbyServer = new Deferred("transitionToLobbyServer");
  private reconnecting = false;
  private disposed = false;
  private _gameServerUrlOption: string | null = null;
  private _gameServerNameOption: GameServerName | null = null;

  private offlineServers: {
    lobbyServer: undefined | LobbyServer;
    gameServer: GameServer | undefined;
  } = {
    lobbyServer: undefined,
    gameServer: undefined,
  };

  constructor(
    private clientApplication: ClientApplication,
    private remoteEndpointFactory: ClientRemoteConnectionEndpointFactory
  ) {}

  makeObservable() {
    makeAutoObservable(this, {}, { autoBind: true });
    this.transitionToLobbyServer.makeObservable();
    this.waitForReconnectionInstructions.makeObservable();
    this.transitionToGameServer.makeObservable();
  }

  private createRemoteEndpoint(
    url: string,
    queryParams: {
      name: string;
      value: string;
    }[]
  ) {
    return this.remoteEndpointFactory.createRemoteEndpoint(url, queryParams);
  }

  private createLocalConnectionEndpoint(
    url: string,
    queryParams: {
      name: string;
      value: string;
    }[]
  ) {
    return InMemoryConnectionEndpointServerRegistry.singleton.connect(
      urlWithQueryParams(url, queryParams),
      {}
    );
  }

  private createModeConnectionEndpoint(
    url: string,
    queryParams: {
      name: string;
      value: string;
    }[]
  ) {
    if (this.isOnline) {
      return this.createRemoteEndpoint(url, queryParams);
    } else if (this.isOffline) {
      return this.createLocalConnectionEndpoint(url, queryParams);
    } else {
      throw new Error(
        "Expected to only try creating a connection endpoint when runtime mode is initialized"
      );
    }
  }

  get isInitialized() {
    return this.runtimeMode !== ConnectionMode.Initializing;
  }
  get canEnterOffline() {
    const { progressTracker } = this.clientApplication.assetService;
    const { initialized, isComplete } = progressTracker;
    return initialized && isComplete;
  }
  set runtimeMode(mode: ConnectionMode) {
    this._mode = mode;
  }
  get runtimeMode() {
    return this._mode;
  }
  get isOnline() {
    return this._mode === ConnectionMode.Online;
  }
  get isOffline() {
    return this._mode === ConnectionMode.Offline;
  }
  get gameServerUrlOption() {
    return this._gameServerUrlOption;
  }
  get gameServerNameOption() {
    return this._gameServerNameOption;
  }

  async resetLobbyConnection() {
    await this.clientApplication.lobbyClientRef.get().close();
    await this.enterOnline();
  }

  enterOnline() {
    this._preferredMode = ConnectionMode.Online;

    return new Promise<void>((resolve, reject) => {
      this._mode = ConnectionMode.Initializing;
      const { connectionStatus } = this.clientApplication.uiStore;
      const { lobbyClientRef, gameClientRef } = this.clientApplication;
      connectionStatus.connectionStatus = ConnectionStatus.Initializing;

      const remoteLobbyServerAddress = this.clientApplication.lobbyServerUrl;
      const queryParams = [];
      const { guestGameReconnectionToken } = this.clientApplication.reconnectionTokenStore;

      if (guestGameReconnectionToken) {
        queryParams.push({
          name: QUERY_PARAMS.GUEST_RECONNECTION_TOKEN,
          value: guestGameReconnectionToken,
        });
      }

      // expect to receive reconnection instructions or expired token message
      this.clientApplication.topologyManager.waitForReconnectionInstructions.arm();

      const connectionEndpoint = this.createRemoteEndpoint(remoteLobbyServerAddress, queryParams);

      connectionEndpoint.once("open", () => {
        resolve();
      });

      if (!lobbyClientRef.isInitialized) {
        lobbyClientRef.setClient(
          new LobbyClient(
            "Lobby server",
            connectionEndpoint,
            this.clientApplication,
            this,
            ConnectionMode.Online
          )
        );
      } else {
        lobbyClientRef.get().resetIntentSequenceCounter();
        lobbyClientRef.get().targetConnectionMode = ConnectionMode.Online;
        // this.runtimeMode = ConnectionMode.Initializing;
        lobbyClientRef.get().setEndpoint(connectionEndpoint);
        lobbyClientRef.get().stopAwaitingReplies();
        this.discardAnswersFromPreviousConnection();
      }
    });
  }

  // the queries in flight can never be answered — the intent sequence they were keyed by has been
  // restarted — and the answers already cached predate a gap in which anything could have changed.
  // clearing them is also what lets a failed query be asked again: a cache entry counts as asked,
  // so without this a query that failed on the way down stays failed until a full page load
  private discardAnswersFromPreviousConnection() {
    this.clientApplication.ladderQueries.failAllPendingQueries();
    this.clientApplication.ladderView.clear();
  }

  enterOffline() {
    this._mode = ConnectionMode.Initializing;
    this._preferredMode = ConnectionMode.Offline;
    const { connectionStatus } = this.clientApplication.uiStore;
    connectionStatus.connectionStatus = ConnectionStatus.Initializing;
    // @TODO - load their local persistence slots
    this.clientApplication.lobbyContext.savedCharacters.setCharacters(
      CharacterControlScheme.Freelancer,
      []
    );
    this.clientApplication.gameWorldView?.sceneEntityService.clearAll();
    this.clientApplication.replayTreeScheduler.clear();
    this.clientApplication.sequentialEventProcessor.cancelQueued();
    this.clientApplication.sequentialEventProcessor.clearCurrent();

    void this.startOfflineServers();
  }

  // the whole offline server stack is reachable only through the fallback above, so it loads on
  // demand instead of in the first-load bundle of every page
  private async startOfflineServers() {
    const { createOfflineLocalServers, LOCAL_OFFLINE_LOBBY_SERVER_URL } = await import(
      "./create-offline-servers"
    );
    const { lobbyClientRef } = this.clientApplication;
    const { lobbyServer, gameServer } = await createOfflineLocalServers(
      this.clientApplication.assetCache
    );
    this.offlineServers.lobbyServer = lobbyServer;
    this.offlineServers.gameServer = gameServer;

    const connectionEndpoint = this.createLocalConnectionEndpoint(
      LOCAL_OFFLINE_LOBBY_SERVER_URL,
      []
    );
    if (!lobbyClientRef.isInitialized) {
      lobbyClientRef.setClient(
        new LobbyClient(
          "Lobby Server",
          connectionEndpoint,
          this.clientApplication,
          this,
          ConnectionMode.Offline
        )
      );
    } else {
      lobbyClientRef.get().targetConnectionMode = ConnectionMode.Offline;
      lobbyClientRef.get().setEndpoint(connectionEndpoint);
    }
  }

  connectWithPrefferedMode() {
    // if we were mid-transition to a game server (e.g. the game no longer exists), abandon it so the
    // "connecting to game" billboard doesn't stay up over the lobby we're returning to
    this.clientApplication.topologyManager.transitionToGameServer.disarm();
    this.clientApplication.topologyManager.transitionToLobbyServer.arm({
      timeoutMs: GAME_SERVER_TRANSITION_TIMEOUT_MS,
      onSuccess: () => {},
      onTimeout: () => {
        this.clientApplication.alertsService.setAlert(
          new Error("Timed out connecting to lobby server")
        );
        this.clientApplication.topologyManager.enterOffline();
      },
    });
    invariant(this._preferredMode !== ConnectionMode.Initializing);

    if (this._preferredMode === ConnectionMode.Offline) {
      return this.enterOffline();
    }
    if (this._preferredMode === ConnectionMode.Online) {
      return this.enterOnline();
    }
  }

  // Called by a client when an established connection drops abnormally (the server went away). Retries
  // the lobby connection with exponential backoff; the lobby re-forwards to the game if it still exists.
  handleUnexpectedDisconnect() {
    if (this.reconnecting) {
      return;
    }
    if (this._preferredMode !== ConnectionMode.Online) {
      return;
    }
    this.reconnecting = true;
    void this.runReconnectLoop();
  }

  private async runReconnectLoop() {
    const { connectionStatus } = this.clientApplication.uiStore;
    connectionStatus.connectionStatus = ConnectionStatus.Disconnected;

    try {
      await retryWithExponentialBackoff(
        {
          maxAttempts: RECONNECT_MAX_ATTEMPTS,
          baseDelayMs: RECONNECT_BASE_DELAY_MS,
          onAttempt: (attempt, maxAttempts) =>
            this.clientApplication.alertsService.setAlert(
              `Connection lost — reconnecting (attempt ${attempt} of ${maxAttempts})…`
            ),
        },
        async () => {
          if (!this.disposed) {
            await this.attemptReconnectOnce();
          }
        }
      );
      if (this.disposed) {
        return;
      }

      this.reconnecting = false;
      this.clientApplication.alertsService.setAlert("Reconnected to server");
      return;
    } catch {
      // fall through to the offline fallback below
    }

    if (this.disposed) {
      return;
    }

    this.reconnecting = false;
    if (this.canEnterOffline) {
      this.clientApplication.alertsService.setAlert("Could not reconnect — entering offline mode");
      this.enterOffline();
    } else {
      this.clientApplication.alertsService.setAlert(new Error("Could not reconnect to the server"));
    }
  }

  private attemptReconnectOnce(): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      let settled = false;
      const settle = (error: null | Error) => {
        if (settled) {
          return;
        }
        settled = true;
        clearTimeout(timeout);
        if (error === null) {
          resolve();
        } else {
          reject(error);
        }
      };

      const timeout = setTimeout(
        () => settle(new Error("reconnect attempt timed out")),
        RECONNECT_ATTEMPT_TIMEOUT_MS
      );
      this.enterOnline()
        .then(() => settle(null))
        .catch((error) => settle(error));
    });
  }

  createGameClient(
    gameServerName: GameServerName,
    url: string,
    queryParams: {
      name: string;
      value: string;
    }[]
  ) {
    const connectionEndpoint = this.createModeConnectionEndpoint(url, queryParams);
    this._gameServerUrlOption = url;
    this._gameServerNameOption = gameServerName;
    this.clientApplication.gameClientRef.setClient(
      new GameClient(
        gameServerName,
        connectionEndpoint,
        this.clientApplication,
        this,
        this.runtimeMode
      )
    );
  }

  dispose() {
    this.disposed = true;
    this.transitionToLobbyServer.disarm();
    this.transitionToGameServer.disarm();
    this.waitForReconnectionInstructions.disarm();
    if (this.clientApplication.lobbyClientRef.isInitialized) {
      this.clientApplication.lobbyClientRef.get().close();
    }
    this.clearGameClient();
  }

  clearGameClient() {
    if (this.clientApplication.gameClientRef.isInitialized) {
      this.clientApplication.gameClientRef.get().close();
      this.clientApplication.gameClientRef.clearClient();
    }
    this._gameServerUrlOption = null;
    this._gameServerNameOption = null;
  }
}
