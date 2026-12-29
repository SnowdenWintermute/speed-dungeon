import {
  AdventuringParty,
  CombatAttribute,
  EntityId,
  EquipmentSlotId,
  EquipmentType,
  FloorNumber,
  invariant,
} from "@speed-dungeon/common";
import { SimulatedDungeonRunReporter } from "../../../simulated-dungeon-runs/run-reporter.ts";
import { SimulatedRunCharacterProfile } from "../../../simulated-dungeon-runs/simulated-run-characters/index.ts";

export type AveragePlayerCharacterAccuracyFloor = Record<FloorNumber, number>;

export class AverageCharacterAccuracyRunReporter implements SimulatedDungeonRunReporter<AveragePlayerCharacterAccuracyFloor> {
  // on each floor
  //  in each room
  //    record the accuracy on each character after their post-battle allocations
  //
  // average the character accuracy in each room if the character build should
  // be counted (don't count bow users)
  //
  // average each floor's accuracy in each room
  //

  updateAfterBattleRewards(party: AdventuringParty): void {
    //
  }

  updateAfterAllocations(
    party: AdventuringParty,
    characterProfiles: Map<EntityId, SimulatedRunCharacterProfile>
  ): void {
    for (const character of party.combatantManager.getPartyMemberCharacters()) {
      const profile = characterProfiles.get(character.getEntityId());
      invariant(profile !== undefined);
      if (!this.characterProfileShouldBeCounted(profile)) {
        continue;
      }

      const accuracy = character
        .getCombatantProperties()
        .attributeProperties.getAttributeValue(CombatAttribute.Accuracy);
    }
  }

  // bow users have very high accuracy by nature of Technique attribute giving ranged attack damage
  // so to target a design goal of "average accuracy" characters we won't count them
  private characterProfileShouldBeCounted(profile: SimulatedRunCharacterProfile) {
    const isBowUser = profile.preferredEquipmentTypesBySlotId
      .get(EquipmentSlotId.MainHand)
      ?.has(EquipmentType.TwoHandedRangedWeapon);
    return !isBowUser;
  }

  assembleReport(): AveragePlayerCharacterAccuracyFloor {
    throw new Error("Method not implemented.");
  }
}
