import {
  ActionIntentAndUser,
  ActionResolutionStep,
  ActionResolutionStepContext,
  ActionResolutionStepType,
} from "./index.js";
import {
  ActivatedTriggersGameUpdateCommand,
  GameUpdateCommandType,
} from "../game-update-commands.js";
import { Combatant } from "../../combatants/index.js";
import { addRemovedConditionStacksToUpdate } from "./hit-outcome-triggers/add-triggered-condition-to-update.js";
import { CombatActionExecutionIntent } from "../../combat/combat-actions/combat-action-execution-intent.js";
import { CombatantId } from "../../aliases.js";

// Made this its own step because conditions were being removed by ticking, then the end turn step
// was trying to sort their turn order tracker but it couldn't get their speed since they no longer
// existed
const stepType = ActionResolutionStepType.RemoveTickedConditionStacks;
export class RemoveTickedConditionStacksActionResolutionStep extends ActionResolutionStep {
  constructor(context: ActionResolutionStepContext) {
    const { actionUserContext } = context;
    const { game, party, actionUser } = actionUserContext;

    const gameUpdateCommand: ActivatedTriggersGameUpdateCommand = {
      type: GameUpdateCommandType.ActivatedTriggers,
      actionUserName: actionUser.getName(),
      actionUserId: actionUser.getEntityId(),
      actionName: context.tracker.actionExecutionIntent.actionName,
      step: stepType,
      completionOrderId: null,
    };

    super(stepType, context, gameUpdateCommand);

    // action was used by a condition, remove stacks and send removed stacks update
    const condition = actionUser;

    const tickPropertiesOption = actionUser.getConditionTickPropertiesOption();

    if (tickPropertiesOption) {
      const { stacksRemovedOnTickCount } = tickPropertiesOption;
      const entityConditionWasAppliedTo = condition.getConditionAppliedTo();
      const hostEntity = party.combatantManager.getCombatantOption(entityConditionWasAppliedTo);
      if (hostEntity === undefined) return; // already removed (like a web might be when killed mid battle)

      const shouldRemoveCombatantOnDeath = hostEntity.combatantProperties.removeFromPartyOnDeath;
      if (hostEntity.combatantProperties.isDead() && shouldRemoveCombatantOnDeath) {
        return;
      }

      const { conditionManager } = hostEntity.combatantProperties;
      conditionManager.removeStacks(condition.getEntityId(), stacksRemovedOnTickCount);

      addRemovedConditionStacksToUpdate(
        condition.getEntityId(),
        stacksRemovedOnTickCount,
        gameUpdateCommand,
        hostEntity.entityProperties.id as CombatantId
      );
    }

    const battleOption = party.getBattleOption(game);
    if (battleOption) {
      const { timeline } = battleOption;
      const staleEntries = timeline.computeStaleEntries();
      timeline.removeEntries(staleEntries);
      gameUpdateCommand.removedBattleTimelineEntryIds = staleEntries;
    }
  }

  protected onTick = () => {};
  getTimeToCompletion = () => 0;
  isComplete = () => true;

  protected getBranchingActions(): Error | ActionIntentAndUser[] {
    const branchingActions: {
      user: Combatant;
      actionExecutionIntent: CombatActionExecutionIntent;
    }[] = [];
    return branchingActions;
  }
}
