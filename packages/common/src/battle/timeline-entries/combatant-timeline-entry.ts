import { TaggedCombatantActionUserCombatantId } from "../../action-user-context/tagged-action-user-id.js";
import { AdventuringParty } from "../../adventuring-party/index.js";
import { AISelectActionAndTarget } from "../../combat/ai-behavior/ai-select-action-and-target.js";
import { ResourceChangePropertiesStrategy } from "../../combat/combat-actions/action-implementations/resource-change-properties-strategy.js";
import { Combatant } from "../../combatants/index.js";
import { SpeedDungeonGame } from "../../game/index.js";
import { RandomNumberGenerationPolicy } from "../../utility-classes/random-number-generation-policy.js";
import { BattleTimelineEntry } from "./index.js";

export class CombatantBattleTimelineEntry extends BattleTimelineEntry<
  TaggedCombatantActionUserCombatantId,
  Combatant
> {
  get actionUserId() {
    return this.taggedActionUserId.combatantId;
  }

  protected requireActionUser(party: AdventuringParty) {
    return party.combatantManager.requireCombatantById(this.taggedActionUserId.combatantId);
  }

  isStale(party: AdventuringParty) {
    const combatantOption = party.combatantManager.getCombatantOption(
      this.taggedActionUserId.combatantId
    );
    const combatantMissing = combatantOption === undefined;
    return combatantMissing || combatantOption.combatantProperties.isDead();
  }

  getNextActionIntentOptionAndUser(
    game: SpeedDungeonGame,
    party: AdventuringParty,
    randomNumberGenerationPolicy: RandomNumberGenerationPolicy,
    resourceChangePropertiesStrategy: ResourceChangePropertiesStrategy
  ) {
    const combatantId = this.actionUserId;
    const activeCombatant = party.combatantManager.requireCombatantById(combatantId);

    const actionExecutionIntent = AISelectActionAndTarget(
      game,
      activeCombatant,
      randomNumberGenerationPolicy,
      resourceChangePropertiesStrategy
    );

    return { actionExecutionIntent, user: activeCombatant };
  }
}
