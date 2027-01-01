import {
  AdventuringParty,
  EntityId,
  FloorNumber,
  MapUtils,
  RoomNumber,
} from "@speed-dungeon/common";
import { SimulatedDungeonRunReporter } from "../../../simulated-dungeon-runs/run-reporter.ts";
import { SimulatedRunCharacterProfile } from "../../../simulated-dungeon-runs/simulated-run-characters/index.ts";

export interface CharacterDefensiveAffixAccessRunReport {
  survivabilityFromAffixesAsHitPointsByRoom: Map<FloorNumber, Map<RoomNumber, number[]>>;
}

export class CharacterDefensiveAffixAccessRunReporter implements SimulatedDungeonRunReporter<CharacterDefensiveAffixAccessRunReport> {
  private survivabilityFromAffixesAsHitPointsByRoom = new Map<
    FloorNumber,
    Map<RoomNumber, number[]>
  >();

  updateAfterBattleRewards(
    party: AdventuringParty,
    characterProfiles: Map<EntityId, SimulatedRunCharacterProfile>
  ): void {}

  updateAfterAllocations(
    party: AdventuringParty,
    characterProfiles: Map<EntityId, SimulatedRunCharacterProfile>
  ): void {
    const { dungeonExplorationManager } = party;
    const floorNumber = dungeonExplorationManager.getCurrentFloor();
    const roomNumber = dungeonExplorationManager.getCurrentRoomNumber();

    for (const character of party.combatantManager.getPartyMemberCharacters()) {
      const floorRecords = MapUtils.getOrCreate(
        this.survivabilityFromAffixesAsHitPointsByRoom,
        floorNumber,
        () => new Map<RoomNumber, number[]>()
      );

      const profile = MapUtils.requireEntry(characterProfiles, character.getEntityId());

      const survivabilityFromAffixesAsHitPoints = profile.goalPerformanceChecker.checkPerformance(
        character,
        profile,
        floorNumber
      ).score;

      MapUtils.getOrCreate(floorRecords, roomNumber, () => []).push(
        survivabilityFromAffixesAsHitPoints
      );
    }
  }

  assembleReport(): CharacterDefensiveAffixAccessRunReport {
    return {
      survivabilityFromAffixesAsHitPointsByRoom: this.survivabilityFromAffixesAsHitPointsByRoom,
    };
  }
}
