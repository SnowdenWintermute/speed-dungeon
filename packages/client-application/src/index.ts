import {
  AssetCache,
  ClientAppAssetService,
  RemoteAssetStore,
  ClientRemoteConnectionEndpointFactory,
  ClientSequentialEventType,
  SerializedOf,
  Battle,
  CombatantId,
} from "@speed-dungeon/common";
import { ActionMenu } from "./action-menu";
import { ClientApplicationSession } from "./client-application-session";
import { ClientApplicationGameContext } from "./client-application-game-context";
import { DetailableEntityFocus } from "./detailables/detailable-entity-focus";
import { CombatantFocus } from "./combatant-focus";
import { CombatantClickHandler } from "./combatant-click-handler";
import { ClientApplicationLobbyContext } from "./client-application-lobby-context";
import { TargetIndicatorStore } from "./target-indicator-store";
import { EventLogStore } from "./event-log/event-log-store";
import { FloatingMessagesStore } from "./event-log/floating-messages-store";
import { EventLogGameMessageService } from "./event-log/event-log-service";
import { FloatingMessageService } from "./event-log/floating-messages-service";
import { AlertsService } from "./alerts";
import { ErrorRecordService } from "./error-record-service";
import { ClientLogRecorder } from "./client-log-recorder";
import { TickScheduler } from "./replay-execution/replay-tree-tick-schedulers";
import { ReplayTreeScheduler } from "./replay-execution/replay-tree-scheduler";
import { ImageStore } from "./image-store";
import { ItemThumbnailService } from "./item-thumbnails";
import { ItemThumbnailCache } from "./item-thumbnails/item-thumbnail-cache";
import { ItemThumbnailRendererFactory } from "./item-thumbnails/item-thumbnail-renderer";
import { UiStore } from "./ui";
import { ClientSingleton } from "./clients/singleton";
import { ClientSequentialEventProcessor } from "./sequential-event-processor";
import type { GameWorldView } from "@/game-world-view";
import { BroadcastChannelMananger } from "./broadcast-channel";
import { ConnectionTopology } from "./connection-topology";
import { GameClient } from "./clients/game";
import { LobbyClient } from "./clients/lobby";
import { ReconnectionTokenStore } from "./reconnection-token-store";
import { RootActionMenuScreen } from "./action-menu/screens/root";
import { ClientLadderQueries } from "./client-ladder-queries";
import { LadderViewStore } from "./ladder-view";
import { ItemCommands } from "./item-commands";
import { ItemDragService } from "./item-drag/drag-service";
import { BattleTimelineChanges } from "@speed-dungeon/common";
import { BattleTimeline } from "@speed-dungeon/common";

/* composition root for frontend subsystems */
export class ClientApplication {
  private _gameWorldView: null | GameWorldView = null;
  // clients
  readonly gameClientRef = new ClientSingleton<GameClient>();
  readonly lobbyClientRef = new ClientSingleton<LobbyClient>();
  readonly assetService: ClientAppAssetService;

  // event processing
  readonly replayTreeScheduler: ReplayTreeScheduler;
  readonly sequentialEventProcessor: ClientSequentialEventProcessor;
  private unregisterReplayManagerTick: () => void;

  // core state
  readonly session = new ClientApplicationSession();
  readonly gameContext: ClientApplicationGameContext;
  readonly lobbyContext = new ClientApplicationLobbyContext();

  // ui state
  readonly actionMenu = new ActionMenu(this);
  readonly combatantClickHandler = new CombatantClickHandler(this);
  readonly combatantFocus: CombatantFocus;
  readonly detailableEntityFocus = new DetailableEntityFocus();
  readonly targetIndicatorStore: TargetIndicatorStore;
  readonly imageStore = new ImageStore();
  readonly itemThumbnails: ItemThumbnailService;
  readonly uiStore = new UiStore(this);
  readonly ladderQueries = new ClientLadderQueries(this);
  readonly ladderView = new LadderViewStore(this);
  readonly itemCommands = new ItemCommands(this);
  readonly dragService = new ItemDragService(this);

  // notifications/user readable logs
  readonly eventLogStore = new EventLogStore();
  readonly eventLogMessageService: EventLogGameMessageService;
  readonly floatingMessagesStore = new FloatingMessagesStore();
  readonly floatingMessagesService = new FloatingMessageService(this.floatingMessagesStore);
  readonly alertsService = new AlertsService();
  readonly errorRecordService = new ErrorRecordService();
  readonly clientLogRecorder: ClientLogRecorder;

  // browser tab sync
  readonly broadcastChannel: BroadcastChannelMananger;

  // topology
  readonly topologyManager: ConnectionTopology;

  // for saving this client's auth id for use in tests or in local servers
  public localUntrustedAuthSessionIdQueryParam = "";

  constructor(
    readonly assetCache: AssetCache, // determined by the environment (browser, test, electron, capacitor)
    remoteAssetStore: RemoteAssetStore, // determined by the environment (real HTTP store, test fake, etc.)
    public lobbyServerUrl: string,
    replayManagerTickScheduler: TickScheduler,
    clientLogRecorder: ClientLogRecorder,
    remoteEndpointFactory: ClientRemoteConnectionEndpointFactory,
    readonly reconnectionTokenStore: ReconnectionTokenStore,
    itemThumbnailCache: ItemThumbnailCache,
    // supplied by the environment so the babylon renderer is only loaded on a cache miss
    createItemThumbnailRenderer: ItemThumbnailRendererFactory
  ) {
    this.assetService = new ClientAppAssetService(
      remoteAssetStore,
      assetCache,
      new Map(),
      () => true,
      (error: Error) => {
        this.alertsService.setAlert(error, false);
      }
    );
    this.clientLogRecorder = clientLogRecorder;
    this.itemThumbnails = new ItemThumbnailService(
      itemThumbnailCache,
      this.assetService,
      createItemThumbnailRenderer
    );

    this.topologyManager = new ConnectionTopology(this, remoteEndpointFactory);

    this.replayTreeScheduler = new ReplayTreeScheduler(this);
    this.unregisterReplayManagerTick = replayManagerTickScheduler((deltaMs) =>
      this.replayTreeScheduler.tick(deltaMs)
    );

    this.gameContext = new ClientApplicationGameContext(this.session);
    this.combatantFocus = new CombatantFocus(this);
    this.targetIndicatorStore = new TargetIndicatorStore();
    this.eventLogMessageService = new EventLogGameMessageService(this);
    this.sequentialEventProcessor = new ClientSequentialEventProcessor(this);
    this.broadcastChannel = new BroadcastChannelMananger(
      this.lobbyClientRef,
      this.uiStore.httpRequests
    );
  }

  makeObservable() {
    this.topologyManager.makeObservable();
    this.lobbyContext.makeObservable();
    this.ladderView.makeObservable();
    this.targetIndicatorStore.makeObservable();
    // this.sequentialEventProcessor.makeObservable();
    // @TODO - find other subsystems that are calling .makeObservable() in their constructors
    // and move them here
  }

  setReplayManagerTickScheduler(scheduler: TickScheduler) {
    this.unregisterReplayManagerTick();
    this.unregisterReplayManagerTick = scheduler((deltaMs) =>
      this.replayTreeScheduler.tick(deltaMs)
    );
  }

  dispose() {
    this.unregisterReplayManagerTick();
    if (this.lobbyClientRef.isInitialized) {
      this.lobbyClientRef.get().close();
    }
    this.gameWorldView?.dispose();
    this.clientLogRecorder.dispose();
    this.assetService.dispose();
    this.itemThumbnails.dispose();
  }

  setGameWorldView(gameWorldView: GameWorldView) {
    this._gameWorldView = gameWorldView;
  }

  clearGameWorldView() {
    this._gameWorldView?.dispose();
    this._gameWorldView = null;
  }

  get gameWorldView() {
    return this._gameWorldView;
  }

  handleGameStartedOrFullUpdateReceived() {
    this.actionMenu.initialize(new RootActionMenuScreen(this));

    this.combatantFocus.focusFirstOwnedCharacter();
    const { game, party } = this.combatantFocus.requireFocusedCharacterContext();
    const battleOption = game.battles.get(party.battleId || "");
    if (battleOption) {
      const { timeline } = battleOption;
      const fastestEntry = timeline.requireFastestTimelineEntry();
      timeline.refreshForecast();
      this.combatantFocus.handleBattleStart(fastestEntry);
    }

    if (!game.clock.isLive()) {
      game.clock.startLiveSession();
    }

    this.gameWorldView?.setDefaultCameraPositionForGame();

    party.dungeonExplorationManager.setCurrentFloor(game.selectedStartingFloor);
    this.gameWorldView?.environment.groundPlane.clear();

    const { combatantManager } = party;

    combatantManager.updateHomePositions();
    combatantManager.setAllCombatantsToHomePositions();
    this.sequentialEventProcessor.scheduleEvent({
      type: ClientSequentialEventType.SynchronizeCombatantModels,
      data: { softCleanup: true, placeInHomePositions: true },
    });
  }

  handleBattleFullUpdate(
    serializedBattleOption: {
      battle: SerializedOf<Battle>;
      combatantActionPoints: { combatantId: CombatantId; actionPoints: number }[];
    } | null
  ) {
    const { game, party } = this.combatantFocus.requireFocusedCharacterContext();

    if (serializedBattleOption === null) {
      game.battles.clear();
      return;
    }

    const deserializedBattle = Battle.fromSerialized(serializedBattleOption.battle, game, party);
    party.setBattleId(deserializedBattle.id);
    deserializedBattle.makeObservable();
    game.battles.set(deserializedBattle.id, deserializedBattle);

    for (const { combatantId, actionPoints } of serializedBattleOption.combatantActionPoints) {
      party.combatantManager
        .requireCombatantById(combatantId)
        .getCombatantProperties()
        .resources.setActionPoints(actionPoints);
    }

    const { timeline } = deserializedBattle;
    const currentActorIsPlayerControlled = timeline.fastestActionUserIsPlayerControlled();
    timeline.refreshForecast();

    const turnTracker = deserializedBattle.timeline.requireFastestTimelineEntry();
    this.combatantFocus.handleBattleStart(turnTracker);

    if (!currentActorIsPlayerControlled) {
      // it is ai controlled so lock input
      party.inputLock.lockInput();
    }
  }

  requireBattleTimeline() {
    const game = this.gameContext.requireGame();
    const battle = this.gameContext.requireParty().requireBattle(game);
    return battle.timeline;
  }

  applyBattleTimelineChanges(changes: BattleTimelineChanges) {
    const timeline = this.requireBattleTimeline();
    timeline.applyChanges(changes);
    this.handleBattleTimelineChanged(timeline);
  }

  handleBattleTimelineChanged(timeline: BattleTimeline) {
    timeline.refreshForecast();
    this.combatantFocus.updateFocusedCharacterOnNewTurnOrder(
      timeline.requireFastestTimelineEntry()
    );
  }

  refreshBattleTimelineIfInBattle() {
    const game = this.gameContext.requireGame();
    const party = this.gameContext.requireParty();
    const battleOption = party.getBattleOption(game);
    if (battleOption) {
      this.handleBattleTimelineChanged(battleOption.timeline);
    }
  }
}
