import {
  AdventuringParty,
  ArrayUtils,
  CombatAttribute,
  EntityId,
  EquipmentSlotId,
  EquipmentType,
  FloorNumber,
  invariant,
  MapUtils,
  RoomNumber,
} from "@speed-dungeon/common";
import { SimulatedDungeonRunReporter } from "../../../simulated-dungeon-runs/run-reporter.ts";
import { SimulatedRunCharacterProfile } from "../../../simulated-dungeon-runs/simulated-run-characters/index.ts";

export type AveragePlayerCharacterAccuracyByFloor = Map<FloorNumber, number>;

export class AverageCharacterAccuracyRunReporter implements SimulatedDungeonRunReporter<AveragePlayerCharacterAccuracyByFloor> {
  private averageAccuracies = new Map<FloorNumber, Map<RoomNumber, number>>();

  updateAfterBattleRewards(party: AdventuringParty): void {
    //
  }

  updateAfterAllocations(
    party: AdventuringParty,
    characterProfiles: Map<EntityId, SimulatedRunCharacterProfile>
  ): void {
    const characterAccuracies: number[] = [];

    for (const character of party.combatantManager.getPartyMemberCharacters()) {
      const profile = characterProfiles.get(character.getEntityId());
      invariant(profile !== undefined);
      if (!this.characterProfileShouldBeCounted(profile)) {
        continue;
      }

      const accuracy = character
        .getCombatantProperties()
        .attributeProperties.getAttributeValue(CombatAttribute.Accuracy);

      characterAccuracies.push(accuracy);
    }

    const { dungeonExplorationManager } = party;
    const floorNumber = dungeonExplorationManager.getCurrentFloor();
    const roomNumber = dungeonExplorationManager.getCurrentRoomNumber();

    const average = ArrayUtils.average(characterAccuracies);

    MapUtils.getOrCreate(this.averageAccuracies, floorNumber, () => {
      return new Map<RoomNumber, number>();
    }).set(roomNumber, average);
  }

  // bow users have very high accuracy by nature of Technique attribute giving ranged attack damage
  // so to target a design goal of "average accuracy" characters we won't count them
  private characterProfileShouldBeCounted(profile: SimulatedRunCharacterProfile) {
    const isBowUser = profile.preferredEquipmentTypesBySlotId
      ?.get(EquipmentSlotId.MainHand)
      ?.has(EquipmentType.TwoHandedRangedWeapon);
    return !isBowUser;
  }

  assembleReport(): AveragePlayerCharacterAccuracyByFloor {
    const result = new Map<FloorNumber, number>();
    for (const [floorNumber, roomAverages] of this.averageAccuracies) {
      const floorAverage = ArrayUtils.average([...roomAverages.values()]);
      result.set(floorNumber, floorAverage);
    }

    return result;
  }
}
