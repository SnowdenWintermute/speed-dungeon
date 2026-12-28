import { CombatAttribute, Combatant } from "@speed-dungeon/common";
import { GoalPerformanceChecker } from "./index.ts";
import { SimulatedRunCharacterProfile } from "../simulated-dungeon-runs/simulated-run-characters/index.ts";

/** the attribute scored is not always one that can be allocated: accuracy is bought with technique,
 * and that derivation may stop being one for one */
export class TotalAttributeGoalPerformanceChecker extends GoalPerformanceChecker {
  constructor(
    private attribute: CombatAttribute,
    simulatedRunCharacterProfile: SimulatedRunCharacterProfile
  ) {
    super(simulatedRunCharacterProfile);
  }

  checkPerformance(combatant: Combatant) {
    return {
      score: combatant
        .getCombatantProperties()
        .attributeProperties.getAttributeValue(this.attribute),
      isWearingPreferredEquipment: this.isWearingPreferredEquipment(combatant),
    };
  }
}
