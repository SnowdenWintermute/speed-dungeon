import {
  AdventuringParty,
  CombatantAttributeRecord,
  CombatantClass,
  EntityId,
  EquipmentBaseItemMap,
  FloorNumber,
  MapUtils,
  RoomNumber,
  RoomOnFloor,
} from "@speed-dungeon/common";
import { SimulatedDungeonRunReporter } from "../../../simulated-dungeon-runs/run-reporter.ts";
import { SimulatedRunCharacterProfile } from "../../../simulated-dungeon-runs/simulated-run-characters/index.ts";

export interface EquipmentAttributeRequirementsRunReport {
  roomsEquipmentFirstSeenAt: EquipmentBaseItemMap<RoomOnFloor>;
  attributesByRoom: Map<
    FloorNumber,
    Map<
      RoomNumber,
      {
        mainClass: CombatantClass;
        attributes: CombatantAttributeRecord;
      }[]
    >
  >;
}

export class EquipmentAttributeRequirementRunReporter implements SimulatedDungeonRunReporter<EquipmentAttributeRequirementsRunReport> {
  private roomsEquipmentFirstSeenAt = new EquipmentBaseItemMap<RoomOnFloor>();

  private attributesByRoom = new Map<
    FloorNumber,
    Map<
      RoomNumber,
      {
        mainClass: CombatantClass;
        attributes: CombatantAttributeRecord;
      }[]
    >
  >();

  updateAfterBattleRewards(party: AdventuringParty): void {
    const { dungeonExplorationManager } = party;
    const floorNumber = dungeonExplorationManager.getCurrentFloor();
    const roomNumber = dungeonExplorationManager.getCurrentRoomNumber();

    const availableEquipment = party.currentRoom.inventory.equipment;
    for (const equipment of availableEquipment) {
      const baseItem = equipment.getBaseItem();
      const alreadySeen = this.roomsEquipmentFirstSeenAt.has(baseItem);
      if (alreadySeen) {
        continue;
      }

      this.roomsEquipmentFirstSeenAt.set(baseItem, { floorNumber, roomNumber });
    }
  }

  updateAfterAllocations(
    party: AdventuringParty,
    _characterProfiles: Map<EntityId, SimulatedRunCharacterProfile>
  ): void {
    const { dungeonExplorationManager } = party;
    const floorNumber = dungeonExplorationManager.getCurrentFloor();
    const roomNumber = dungeonExplorationManager.getCurrentRoomNumber();

    for (const character of party.combatantManager.getPartyMemberCharacters()) {
      const floorRecords = MapUtils.getOrCreate(
        this.attributesByRoom,
        floorNumber,
        () =>
          new Map<
            RoomNumber,
            {
              mainClass: CombatantClass;
              attributes: CombatantAttributeRecord;
            }[]
          >()
      );
      const combatantProperties = character.getCombatantProperties();
      const { classProgressionProperties, attributeProperties } = combatantProperties;
      MapUtils.getOrCreate(floorRecords, roomNumber, () => []).push({
        mainClass: classProgressionProperties.getMainClass().combatantClass,
        attributes: attributeProperties.getTotalAttributes(),
      });
    }
  }

  assembleReport(): EquipmentAttributeRequirementsRunReport {
    return {
      roomsEquipmentFirstSeenAt: this.roomsEquipmentFirstSeenAt,
      attributesByRoom: this.attributesByRoom,
    };
  }
}
