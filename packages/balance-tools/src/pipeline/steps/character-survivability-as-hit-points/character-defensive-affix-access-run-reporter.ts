import {
  AdventuringParty,
  Combatant,
  EntityId,
  FloorNumber,
  MapUtils,
  RoomNumber,
} from "@speed-dungeon/common";
import { SimulatedDungeonRunReporter } from "../../../simulated-dungeon-runs/run-reporter.ts";
import { SimulatedRunCharacterProfile } from "../../../simulated-dungeon-runs/simulated-run-characters/index.ts";
import { affixIsDefensive } from "./affix-is-defensive.ts";

export interface CharacterDefensiveAffixAccessRunReport {
  survivabilityFromAffixesAsHitPointsByRoom: Map<FloorNumber, Map<RoomNumber, number[]>>;
  totalDefensiveAffixesWornCountByRoom: Map<FloorNumber, Map<RoomNumber, number[]>>;
}

export class CharacterDefensiveAffixAccessRunReporter implements SimulatedDungeonRunReporter<CharacterDefensiveAffixAccessRunReport> {
  private survivabilityFromAffixesAsHitPointsByRoom = new Map<
    FloorNumber,
    Map<RoomNumber, number[]>
  >();

  private characterWornAffixCountsByRoom = new Map<FloorNumber, Map<RoomNumber, number[]>>();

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
      const profile = MapUtils.requireEntry(characterProfiles, character.getEntityId());
      this.updateSurivabilityRecords(floorNumber, roomNumber, character, profile);
      this.updateTotalDefensiveAffixCounts(floorNumber, roomNumber, character);
    }
  }

  private updateTotalDefensiveAffixCounts(
    floorNumber: number,
    roomNumber: number,
    character: Combatant
  ) {
    // total defensive affixes worn
    const wornEquipment = character
      .getCombatantProperties()
      .equipment.getAllEquippedItems({ includeUnselectedHotswapSlots: false });
    let totalAffixesWornCount = 0;
    for (const equipment of wornEquipment) {
      const equipmentAffixCount = equipment
        .entries()
        .filter(([affixType, affix]) => affixIsDefensive(affixType)).length;

      totalAffixesWornCount += equipmentAffixCount;
    }

    const floorRecords = MapUtils.getOrCreate(
      this.characterWornAffixCountsByRoom,
      floorNumber,
      () => new Map<RoomNumber, number[]>()
    );

    MapUtils.getOrCreate(floorRecords, roomNumber, () => []).push(totalAffixesWornCount);
  }

  private updateSurivabilityRecords(
    floorNumber: number,
    roomNumber: number,
    character: Combatant,
    profile: SimulatedRunCharacterProfile
  ) {
    const floorRecords = MapUtils.getOrCreate(
      this.survivabilityFromAffixesAsHitPointsByRoom,
      floorNumber,
      () => new Map<RoomNumber, number[]>()
    );

    const survivabilityFromAffixesAsHitPoints = profile.goalPerformanceChecker.checkPerformance(
      character,
      profile,
      floorNumber
    ).score;

    MapUtils.getOrCreate(floorRecords, roomNumber, () => []).push(
      survivabilityFromAffixesAsHitPoints
    );
  }

  assembleReport(): CharacterDefensiveAffixAccessRunReport {
    return {
      survivabilityFromAffixesAsHitPointsByRoom: this.survivabilityFromAffixesAsHitPointsByRoom,
      totalDefensiveAffixesWornCountByRoom: this.characterWornAffixCountsByRoom,
    };
  }
}
