import { ThreatChanges } from "../../combat/action-results/action-hit-outcome-calculation/resource-changes.js";
import { COMBAT_ACTIONS } from "../../combat/combat-actions/action-implementations/index.js";
import { Combatant } from "../../combatants/index.js";
import { ThreatCalculator } from "../../combatants/threat-manager/threat-calculator.js";
import { ActionCompletionUpdateCommand, GameUpdateCommandType } from "../game-update-commands.js";
import {
  ActionIntentAndUser,
  ActionResolutionStep,
  ActionResolutionStepContext,
  ActionResolutionStepType,
} from "./index.js";
import { BattleTimelineChanges } from "../../battle/timeline-entries/index.js";
import { EntityId } from "../../aliases.js";

const stepType = ActionResolutionStepType.EvaluatePlayerEndTurnAndInputLock;
export class EvaluatePlayerEndTurnAndInputLockActionResolutionStep extends ActionResolutionStep {
  branchingActions: ActionIntentAndUser[] = [];
  constructor(context: ActionResolutionStepContext) {
    super(stepType, context, null); // this step should produce no game update unless it is unlocking input
    const { party } = context.actionUserContext;

    const gameUpdateCommandOption = evaluatePlayerEndTurnAndInputLock(context);
    if (gameUpdateCommandOption) {
      this.gameUpdateCommandOption = gameUpdateCommandOption;
      party.combatantManager.updateHomePositionsToPointAtTopThreat();
    }
  }

  protected onTick = () => {};
  getTimeToCompletion = () => 0;
  isComplete = () => true;

  getBranchingActions(): Error | ActionIntentAndUser[] {
    const toReturn = this.branchingActions;
    return toReturn;
  }
}

export function evaluatePlayerEndTurnAndInputLock(context: ActionResolutionStepContext) {
  const { tracker } = context;
  const { sequentialActionManagerRegistry } = tracker.parentActionManager;
  const { game, party, actionUser } = context.actionUserContext;
  const battleOption = party.getBattleOption(game);

  // FOR SERVER
  sequentialActionManagerRegistry.decrementInputLockReferenceCount();

  // only decay threat for combatant turns ending
  // not for conditions or action entities
  const threatChanges = new ThreatChanges();
  if (actionUser instanceof Combatant) {
    const threatCalculator = new ThreatCalculator(
      threatChanges,
      context.tracker.hitOutcomes,
      context.actionUserContext.party,
      actionUser,
      context.tracker.actionExecutionIntent.actionName
    );
    threatCalculator.addVolatileThreatDecay();
  }

  const userIsCombatant = actionUser instanceof Combatant;
  const action = COMBAT_ACTIONS[tracker.actionExecutionIntent.actionName];
  const noActionPointsLeft =
    userIsCombatant && actionUser.combatantProperties.resources.getActionPoints() === 0;
  const requiresTurnInThisContext = action.costProperties.requiresCombatTurnInThisContext(
    context,
    action
  );
  const requiredTurn = requiresTurnInThisContext || noActionPointsLeft;
  const turnAlreadyEnded = battleOption !== null && !battleOption.timeline.turnInProgress;
  const shouldEndTurn = requiredTurn && !turnAlreadyEnded && battleOption;

  let timelineChanges: BattleTimelineChanges = {
    registrations: [],
    removedEntryIds: [],
    timingUpdates: [],
  };
  if (battleOption) {
    const { timeline } = battleOption;
    timelineChanges = timeline.computeReconciliation(context.rngPolicy.initiative);
    timeline.applyChanges(timelineChanges);
  }

  let turnEndedByActionUserId: EntityId | undefined;
  if (shouldEndTurn) {
    const { timeline } = battleOption;
    const timingUpdates = timeline.computeTurnEndUpdates(action.name);
    const turnTakerId = timeline.requireEntryCurrentlyTakingTurnId()?.forActionUserId;

    timeline.endCurrentTurn(timingUpdates);
    timelineChanges.timingUpdates = timingUpdates;

    party.getActionUserById(turnTakerId)?.handleTurnEnded();
    turnEndedByActionUserId = turnTakerId;

    if (threatChanges) {
      threatChanges.applyToGame(party);
    }
  }

  const hasRemainingActions = tracker.parentActionManager.getRemainingActionsToExecute().length > 0;
  const blockingStepsPending = sequentialActionManagerRegistry.inputBlockingActionStepsArePending();
  const noBlockingActionsRemain = !hasRemainingActions && !blockingStepsPending;

  let shouldUnlockInput = false;

  if (battleOption === null) {
    if (noBlockingActionsRemain) {
      shouldUnlockInput = true;
    }
  } else if (noBlockingActionsRemain) {
    const newlyUpdatedCurrentTurnIsPlayerControlled =
      battleOption.timeline.fastestActionUserIsPlayerControlled();

    if (newlyUpdatedCurrentTurnIsPlayerControlled) {
      shouldUnlockInput = true;
    }
  }

  const timelineChanged =
    timelineChanges.registrations.length > 0 ||
    timelineChanges.removedEntryIds.length > 0 ||
    timelineChanges.timingUpdates.length > 0;

  if (!shouldUnlockInput && !requiredTurn && !timelineChanged) {
    return;
  }

  // push a game update command to unlock input
  const gameUpdateCommandOption: ActionCompletionUpdateCommand = {
    type: GameUpdateCommandType.ActionCompletion,
    actionName: context.tracker.actionExecutionIntent.actionName,
    step: stepType,
    completionOrderId: null,
    battleTimelineChanges: timelineChanged ? timelineChanges : undefined,
    turnEndedByActionUserId,
  };

  if (!threatChanges.isEmpty()) {
    gameUpdateCommandOption.threatChanges = threatChanges;
  }

  if (shouldUnlockInput) {
    gameUpdateCommandOption.unlockInput = true;
    sequentialActionManagerRegistry.durationSpentInInputLock =
      context.manager.sequentialActionManagerRegistry.time.ms;
  }

  return gameUpdateCommandOption;
}
