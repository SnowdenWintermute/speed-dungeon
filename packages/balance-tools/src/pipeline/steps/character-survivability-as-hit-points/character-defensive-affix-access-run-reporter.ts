import {
  AdventuringParty,
  Combatant,
  DungeonRoomMap,
  EntityId,
  MapUtils,
  RoomOnFloor,
} from "@speed-dungeon/common";
import { SimulatedDungeonRunReporter } from "../../../simulated-dungeon-runs/run-reporter.ts";
import { SimulatedRunCharacterProfile } from "../../../simulated-dungeon-runs/simulated-run-characters/index.ts";
import { affixIsDefensive } from "./affix-is-defensive.ts";

export interface CharacterDefensiveAffixAccessRunReport {
  survivabilityFromAffixesAsHitPointsByRoom: DungeonRoomMap<number[]>;
  totalDefensiveAffixesWornCountByRoom: DungeonRoomMap<number[]>;
}

export class CharacterDefensiveAffixAccessRunReporter implements SimulatedDungeonRunReporter<CharacterDefensiveAffixAccessRunReport> {
  private survivabilityFromAffixesAsHitPointsByRoom = new DungeonRoomMap<number[]>();
  private characterWornAffixCountsByRoom = new DungeonRoomMap<number[]>();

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
      const roomOnFloor = { roomNumber, floorNumber };
      this.updateSurivabilityRecords(roomOnFloor, character, profile);
      this.updateTotalDefensiveAffixCounts(roomOnFloor, character);
    }
  }

  private updateTotalDefensiveAffixCounts(roomOnFloor: RoomOnFloor, character: Combatant) {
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

    this.characterWornAffixCountsByRoom
      .getOrCreate(roomOnFloor, () => [])
      .push(totalAffixesWornCount);
  }

  private updateSurivabilityRecords(
    roomOnFloor: RoomOnFloor,
    character: Combatant,
    profile: SimulatedRunCharacterProfile
  ) {
    const survivabilityFromAffixesAsHitPoints = profile.goalPerformanceChecker.checkPerformance(
      character,
      profile,
      roomOnFloor.floorNumber
    ).score;

    this.survivabilityFromAffixesAsHitPointsByRoom
      .getOrCreate(roomOnFloor, () => [])
      .push(survivabilityFromAffixesAsHitPoints);
  }

  assembleReport(): CharacterDefensiveAffixAccessRunReport {
    return {
      survivabilityFromAffixesAsHitPointsByRoom: this.survivabilityFromAffixesAsHitPointsByRoom,
      totalDefensiveAffixesWornCountByRoom: this.characterWornAffixCountsByRoom,
    };
  }
}
