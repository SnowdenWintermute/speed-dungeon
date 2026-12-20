import { CharacterLifecycleController } from "./controllers/character-lifecycle.js";
import { SavedCharactersController } from "./controllers/saved-characters.js";
import { LadderGameRecordsController } from "./controllers/ladder-game-records.js";
import { createLobbyClientIntentHandlers } from "./create-lobby-client-intent-handlers.js";
import { LobbyGameLifecycleController } from "./controllers/game-lifecycle.js";
import { LobbyState } from "./lobby-state.js";
import { PartySetupController } from "./controllers/party-setup.js";
import { LobbySessionLifecycleController } from "./controllers/session-lifecycle.js";
import {
  ConnectionIdentityResolutionContext,
  IdentityProviderService,
} from "../services/identity-provider.js";
import { SpeedDungeonProfileService } from "../services/profiles.js";
import { ExperiencePointsLadderService } from "../services/experience-points-ladder-service.js";
import { IdGenerator } from "../../utility-classes/index.js";
import { AffixGenerator } from "../../items/item-creation/affix-generator.js";
import { ItemBuilder, EquipmentRandomizer } from "../../items/item-creation/item-builder/index.js";
import { UserIdType } from "../sessions/user-ids.js";
import { AuthSessionIdParser, IncomingConnectionGateway } from "../incoming-connection-gateway.js";
import { CrossServerBroadcasterService } from "../services/cross-server-broadcaster/index.js";
import { ServerCommand } from "../services/server-command/index.js";
import { GameStateUpdate, GameStateUpdateType } from "../../packets/game-state-updates.js";
import { GameServerRegistry } from "../services/game-server-registry/index.js";
import { GameSessionStoreService } from "../services/game-session-store/index.js";
import { TransportDisconnectReason } from "../../transport/disconnect-reasons.js";
import { UserSession, UserSessionConnectionState } from "../sessions/user-session.js";
import { GameHandoffManager } from "./game-handoff/game-handoff-manager.js";
import { SpeedDungeonServer } from "../speed-dungeon-server.js";
import { LobbyReconnectionProtocol } from "./reconnection/index.js";
import { ConnectionContextType } from "../reconnection-protocol/index.js";
import { ConnectionEndpoint } from "../../transport/connection-endpoint.js";
import { GameServerName } from "../../aliases.js";
import {
  CharacterCreationPolicy,
  CharacterCreationPolicyConstructor,
} from "../../character-creation/character-creation-policy.js";
import { RandomNumberGenerationPolicy } from "../../utility-classes/random-number-generation-policy.js";
import { HeartbeatScheduler, HeartbeatTask } from "../../primatives/heartbeat.js";
import { GAME_CONFIG, LOBBY_DANGLING_RESOURCES_CLEANUP_MS } from "../../app-consts.js";
import { UserGlobalGameSessionStore } from "../services/global-auth-game-connection-session-store/index.js";
import {
  GameServerSessionClaimToken,
  OpaqueEncryptionTokenCodec,
} from "./game-handoff/session-claim-token.js";
import { GuestSessionReconnectionToken } from "../game-server/reconnection/guest-session-reconnection-token.js";
import { ClientAppMessageType } from "../../packets/client-app-message.js";
import { MessageDispatchOutbox } from "../update-delivery/outbox.js";
import { UserGameDataPersistenceService } from "../services/user-game-data-persistence/index.js";
import { GameExistenceChecker } from "./game-existence-queries.js";
import { GameModePolicyStore } from "../../game-modes/game-mode-policy-store.js";
import { IronmanRunController } from "../controllers/ironman-run-controller.js";
import { GameRecordsLadderService } from "../../ladder/records/game-records-ladder-service.js";
import { LadderRecordsPersistenceStrategy } from "../../ladder/records/ladder-records-persistence-strategy.js";
import { LocalLadderQueries } from "../../ladder/queries/local-ladder-queries.js";
import { UsernameDirectory } from "../services/username-directory.js";
import { getEquipmentTemplateCatalog } from "../../items/item-creation/equipment-templates/equipment-template-catalog.js";

export interface LobbyExternalServices {
  identityProviderService: IdentityProviderService;
  usernameDirectory: UsernameDirectory;
  profileService: SpeedDungeonProfileService;
  userGameDataPersistenceService: UserGameDataPersistenceService;
  experiencePointsLadderService: ExperiencePointsLadderService;
  gameRecordsLadderService: GameRecordsLadderService;
  ladderRecordsPersistenceStrategy: LadderRecordsPersistenceStrategy;
  gameSessionStoreService: GameSessionStoreService;
  crossServerBroadcasterService: CrossServerBroadcasterService<GameStateUpdate, ServerCommand>;
  globalGameSessionStore: UserGlobalGameSessionStore;
}

// lives either inside a LobbyServerNode or locally on a ClientApp
export class LobbyServer extends SpeedDungeonServer {
  public readonly lobbyState = new LobbyState();
  public readonly characterCreationPolicy: CharacterCreationPolicy;

  private readonly gameHandoffManager: GameHandoffManager;
  private userIntentHandlers = createLobbyClientIntentHandlers(this);
  private readonly reconnectionProtocol: LobbyReconnectionProtocol;
  private readonly danglingResourcesHeartbeatScheduler = new HeartbeatScheduler();
  // user controllers
  public readonly gameLifecycleController: LobbyGameLifecycleController;
  public readonly partySetupController: PartySetupController;
  public readonly userSessionLifecycleController: LobbySessionLifecycleController;
  public readonly savedCharactersController: SavedCharactersController;
  public readonly savedIronmanRunsController: IronmanRunController;
  public readonly ladderGameRecordsController: LadderGameRecordsController;
  public readonly characterLifecycleController: CharacterLifecycleController;

  // queries
  public readonly gameExistenceChecker: GameExistenceChecker;

  // game modes
  private gameModePolicyStore: GameModePolicyStore;

  constructor(
    protected readonly incomingConnectionGateway: IncomingConnectionGateway,
    private readonly externalServices: LobbyExternalServices,
    private readonly gameServerSessionClaimTokenCodec: OpaqueEncryptionTokenCodec<GameServerSessionClaimToken>,
    private readonly guestReconnectionTokenCodec: OpaqueEncryptionTokenCodec<GuestSessionReconnectionToken>,
    private readonly gameServerRegistry: GameServerRegistry,
    fetchLeastBusyServer: () => Promise<{ name: GameServerName; url: string }>,
    characterCreationPolicyConstructor: CharacterCreationPolicyConstructor,
    rngPolicy: RandomNumberGenerationPolicy,
    private idGenerator: IdGenerator,
    authSessionIdParser: AuthSessionIdParser
  ) {
    super(
      "Lobby",
      incomingConnectionGateway,
      rngPolicy,
      externalServices.crossServerBroadcasterService
    );

    this.startDanglingResourcesCleanupHeartbeat();

    this.gameHandoffManager = new GameHandoffManager(
      this.userSessionRegistry,
      this.updateDispatchFactory,
      externalServices.gameSessionStoreService,
      externalServices.globalGameSessionStore,
      this.gameServerSessionClaimTokenCodec,
      fetchLeastBusyServer
    );

    this.incomingConnectionGateway.initialize((connectionEndpoint, identityContext) => {
      return new Promise<void>((resolve, reject) => {
        this.executor.enqueue(async () => {
          try {
            await this.connectionHandler(connectionEndpoint, identityContext);
            resolve();
          } catch (error) {
            console.info(error);
            reject(error);
          }
        });
      });
    }, authSessionIdParser);
    this.incomingConnectionGateway.listen();

    const affixGenerator = new AffixGenerator(rngPolicy);
    const equipmentRandomizer = new EquipmentRandomizer(rngPolicy, affixGenerator);

    this.characterCreationPolicy = new characterCreationPolicyConstructor(
      this.idGenerator,
      new ItemBuilder(equipmentRandomizer, getEquipmentTemplateCatalog()),
      this.rngPolicy
    );

    this.gameExistenceChecker = new GameExistenceChecker(
      this.lobbyState,
      this.externalServices.gameSessionStoreService
    );

    this.gameModePolicyStore = new GameModePolicyStore(
      this.updateDispatchFactory,
      externalServices.crossServerBroadcasterService,
      externalServices.profileService,
      externalServices.experiencePointsLadderService,
      externalServices.gameRecordsLadderService,
      externalServices.userGameDataPersistenceService,
      this.userSessionRegistry,
      this.lobbyState.gameRegistry,
      externalServices.gameSessionStoreService,
      this.gameExistenceChecker,
      this.idGenerator
    );

    const controllers = this.createControllers(idGenerator);
    this.gameLifecycleController = controllers.gameLifecycleController;
    this.partySetupController = controllers.partySetupController;
    this.userSessionLifecycleController = controllers.userSessionLifecycleController;
    this.savedCharactersController = controllers.savedCharactersController;
    this.savedIronmanRunsController = controllers.savedIronmanRunsController;
    this.ladderGameRecordsController = controllers.ladderGameRecordsController;
    this.characterLifecycleController = controllers.characterLifecycleController;

    this.reconnectionProtocol = new LobbyReconnectionProtocol(
      gameServerSessionClaimTokenCodec,
      this.updateDispatchFactory,
      externalServices.gameSessionStoreService,
      externalServices.globalGameSessionStore,
      gameServerRegistry
    );
  }

  async connectionHandler(
    connectionEndpoint: ConnectionEndpoint,
    identityResolutionContext: ConnectionIdentityResolutionContext
  ) {
    const session = await this.userSessionLifecycleController.createSession(
      connectionEndpoint.id,
      identityResolutionContext
    );

    this.attachIntentHandlersToSessionConnection(
      session,
      connectionEndpoint,
      this.userIntentHandlers
    );

    if (GAME_CONFIG.LOG_LOBBY_CONNECTION_EVENTS) {
      this.logUserConnected(session);
    }

    if (session.taggedUserId.type === UserIdType.Auth) {
      await this.externalServices.profileService.createProfileIfUserHasNone(
        session.taggedUserId.id
      );
      // game records outlive the account that made them, so keep a name on file for when the
      // identity provider stops resolving this id. renaming requires a reconnect to take effect
      await this.externalServices.gameRecordsLadderService.refreshParticipantUsername(
        session.taggedUserId.id,
        session.username
      );
    }

    this.outgoingMessagesGateway.registerEndpoint(connectionEndpoint);

    const connectionContext = await this.reconnectionProtocol.evaluateConnectionContext(session);

    const preexistingSessionOption = this.userSessionRegistry.getSessionByUserId(
      session.taggedUserId.id
    );
    const outbox = new MessageDispatchOutbox<GameStateUpdate>(this.updateDispatchFactory);
    const isPreemption = !!preexistingSessionOption;

    if (preexistingSessionOption) {
      const preemptionOutbox = await this.preemptExistingSession(preexistingSessionOption);
      outbox.pushFromOther(preemptionOutbox);
    }

    if (connectionContext.type === ConnectionContextType.WillForwardToGameServer) {
      const sessionActivationOutbox = await this.userSessionLifecycleController.activateSession(
        session,
        {
          sessionWillBeForwardedToGameServer: true,
        }
      );
      outbox.pushFromOther(sessionActivationOutbox);
      const reconnectionCredentialsOutbox = await connectionContext.issueCredentials();
      outbox.pushFromOther(reconnectionCredentialsOutbox);
    } else {
      const sessionActivationOutbox = await this.userSessionLifecycleController.activateSession(
        session,
        {
          sessionWillBeForwardedToGameServer: false,
        }
      );
      outbox.pushFromOther(sessionActivationOutbox);
      if (isPreemption) {
        // if it is a preemtion but we are sending them to the game server, game server
        // will let them know they preempted
        outbox.pushToConnection(session.connectionId, {
          type: GameStateUpdateType.ClientAppMessage,
          data: ClientAppMessageType.OtherConnectionPreempted,
        });
      }
    }

    this.dispatchOutboxMessages(outbox);
  }

  private async preemptExistingSession(oldSession: UserSession) {
    // disconnect with message any other session for this user in the lobby
    this.outgoingMessagesGateway.submitToConnection(oldSession.connectionId, {
      type: GameStateUpdateType.ClientAppMessage,
      data: ClientAppMessageType.DisconnectedByPreemption,
    });
    this.outgoingMessagesGateway.closeEndpoint(oldSession.connectionId);
    this.outgoingMessagesGateway.unregisterEndpoint(oldSession.connectionId);
    const outbox = await this.userSessionLifecycleController.cleanupSession(oldSession);
    return outbox;
  }

  protected async disconnectionHandler(session: UserSession, reason: TransportDisconnectReason) {
    // If preemption already cleaned this session up, the registry won't have it.
    if (!this.outgoingMessagesGateway.getEndpoint(session.connectionId)) return;

    if (GAME_CONFIG.LOG_LOBBY_CONNECTION_EVENTS) {
      this.logUserDisconnected(session, reason);
    }

    session.connectionState = UserSessionConnectionState.Disconnected;
    this.outgoingMessagesGateway.unregisterEndpoint(session.connectionId);

    // in case this user's connection was dropped before their session was activated
    if (!this.userSessionRegistry.getSessionOption(session.connectionId)) return;

    const outbox = await this.userSessionLifecycleController.cleanupSession(session);

    this.dispatchOutboxMessages(outbox);
  }

  private createControllers(idGenerator: IdGenerator) {
    const savedIronmanRunsController = new IronmanRunController(
      this.externalServices.userGameDataPersistenceService,
      this.externalServices.profileService,
      this.lobbyState.gameRegistry,
      this.externalServices.gameSessionStoreService,
      this.lobbyState,
      this.userSessionRegistry,
      this.updateDispatchFactory,
      this.externalServices.gameRecordsLadderService
    );

    const savedCharactersController = new SavedCharactersController(
      this.externalServices.profileService,
      this.updateDispatchFactory,
      this.externalServices,
      this.characterCreationPolicy
    );

    const ladderGameRecordsController = new LadderGameRecordsController(
      new LocalLadderQueries(
        this.externalServices.ladderRecordsPersistenceStrategy,
        this.externalServices.usernameDirectory,
        this.externalServices.experiencePointsLadderService,
        this.externalServices.userGameDataPersistenceService
      ),
      this.updateDispatchFactory
    );

    const partySetupController = new PartySetupController(
      this.updateDispatchFactory,
      this.gameModePolicyStore,
      idGenerator
    );

    const gameLifecycleController = new LobbyGameLifecycleController(
      this.lobbyState,
      this.updateDispatchFactory,
      partySetupController,
      this.gameExistenceChecker,
      this.gameHandoffManager,
      this.gameModePolicyStore
    );

    const characterLifecycleController = new CharacterLifecycleController(
      this.externalServices.profileService,
      this.updateDispatchFactory,
      this.externalServices.userGameDataPersistenceService,
      this.characterCreationPolicy,
      partySetupController,
      this.gameModePolicyStore
    );

    const userSessionLifecycleController = new LobbySessionLifecycleController(
      this.lobbyState,
      this.userSessionRegistry,
      this.updateDispatchFactory,
      savedCharactersController,
      savedIronmanRunsController,
      gameLifecycleController,
      this.externalServices.identityProviderService,
      idGenerator,
      this.guestReconnectionTokenCodec
    );

    return {
      savedCharactersController,
      partySetupController,
      gameLifecycleController,
      characterLifecycleController,
      userSessionLifecycleController,
      savedIronmanRunsController,
      ladderGameRecordsController,
    };
  }

  startDanglingResourcesCleanupHeartbeat() {
    this.danglingResourcesHeartbeatScheduler.start();
    this.danglingResourcesHeartbeatScheduler.register(
      new HeartbeatTask(LOBBY_DANGLING_RESOURCES_CLEANUP_MS, () => this.cleanUpDanglingResources())
    );
  }

  async cleanUpDanglingResources() {
    // @TODO - figure this out: if a read on the active games starts, then the active game is deleted by
    // closing, then someone creates and disconnects from a game of the same name before the read finishes,
    // we might could actually clean up a valid newly started game with the same name as a previously stale one
    const { gameSessionStoreService } = this.externalServices;

    const pendingGames = await this.externalServices.gameSessionStoreService.getPendingGameSetups();
    for (const pendingGame of pendingGames) {
      if (pendingGame.isStale()) {
        await gameSessionStoreService.deletePendingGameSetup(pendingGame.game.id);
        await this.externalServices.globalGameSessionStore.clearSessionsInGame(pendingGame.game.id);
      }
    }

    const activeGames = await this.externalServices.gameSessionStoreService.getActiveGames();
    for (const activeGame of activeGames) {
      if (activeGame.isStale()) {
        await gameSessionStoreService.deleteActiveGameStatus(activeGame.id);
        await this.externalServices.globalGameSessionStore.clearSessionsInGame(activeGame.id);
      }
    }

    const gameServers = await this.gameServerRegistry.getAllServers();
    for (const gameServer of gameServers) {
      if (gameServer.isStale()) {
        await this.gameServerRegistry.unregister(gameServer.name);
      }
    }
  }
}
