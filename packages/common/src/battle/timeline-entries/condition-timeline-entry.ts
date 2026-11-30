import { ActionUserContext } from "../../action-user-context/index.js";
import { TaggedConditionActionUserConditionAndCombatantId } from "../../action-user-context/tagged-action-user-id.js";
import { AdventuringParty } from "../../adventuring-party/index.js";
import { CombatantCondition } from "../../conditions/index.js";
import { SpeedDungeonGame } from "../../game/index.js";
import { RandomNumberGenerationPolicy } from "../../utility-classes/random-number-generation-policy.js";
import { BattleTimelineEntry } from "./index.js";

export class ConditionBattleTimelineEntry extends BattleTimelineEntry<
  TaggedConditionActionUserConditionAndCombatantId,
  CombatantCondition
> {
  get actionUserId() {
    return this.taggedActionUserId.conditionId;
  }

  protected requireActionUser(party: AdventuringParty) {
    return party.combatantManager.requireConditionOnCombatant(
      this.taggedActionUserId.combatantId,
      this.taggedActionUserId.conditionId
    );
  }

  isStale(party: AdventuringParty) {
    const { combatantManager } = party;
    const { combatantId, conditionId } = this.taggedActionUserId;
    const combatantOption = combatantManager.getCombatantOption(combatantId);

    const combatantIsMissing = combatantOption === undefined;

    if (combatantIsMissing || combatantOption.combatantProperties.isDead()) {
      return true;
    }

    const conditionResult = combatantManager.getConditionOptionOnCombatant(
      combatantId,
      conditionId
    );

    return conditionResult === undefined;
  }

  getNextActionIntentOptionAndUser(
    game: SpeedDungeonGame,
    party: AdventuringParty,
    _randomNumberGenerationPolicy: RandomNumberGenerationPolicy
  ) {
    const { combatantId, conditionId } = this.taggedActionUserId;
    const condition = party.combatantManager.requireConditionOnCombatant(combatantId, conditionId);

    const tickPropertiesOption = condition.getTickProperties();
    if (!tickPropertiesOption) {
      throw new Error("expected condition tick properties were missing");
    }

    const onTick = tickPropertiesOption.onTick(new ActionUserContext(game, party, condition));

    const { actionExecutionIntent, user } = onTick.triggeredAction.actionIntentAndUser;
    return { actionExecutionIntent, user };
  }
}
