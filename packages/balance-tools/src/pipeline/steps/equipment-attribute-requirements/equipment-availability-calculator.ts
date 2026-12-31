import {
  EquipmentBaseItemMap,
  EquipmentBaseItem,
  NormalizedPercentage,
  RoomOnFloor,
  ArrayUtils,
} from "@speed-dungeon/common";
import { EquipmentAttributeRequirementsRunReport } from "./equipment-attribute-requirement-run-reporter.ts";

export class EquipmentAvailabilityCalculator {
  private firstSeenRoomsInOrder = new EquipmentBaseItemMap<RoomOnFloor[]>();

  constructor(runReports: EquipmentAttributeRequirementsRunReport[]) {
    this.recordSortedFirstSeenRooms(runReports);
  }

  private recordSortedFirstSeenRooms(runReports: EquipmentAttributeRequirementsRunReport[]) {
    for (const { roomsEquipmentFirstSeenAt } of runReports) {
      for (const [baseItem, room] of roomsEquipmentFirstSeenAt) {
        this.firstSeenRoomsInOrder.getOrCreate(baseItem, () => []).push(room);
      }
    }

    for (const [_baseItem, rooms] of this.firstSeenRoomsInOrder) {
      rooms.sort((a, b) => a.floorNumber - b.floorNumber || a.roomNumber - b.roomNumber);
    }
  }

  // in the runs in which a given a equipment type was seen, which room
  // number was the equipment seen by a given percentile of the runs
  getRoomSeenByPercentile(
    baseItem: EquipmentBaseItem,
    percentile: NormalizedPercentage
  ): RoomOnFloor | null {
    const rooms = this.firstSeenRoomsInOrder.get(baseItem);
    if (rooms === undefined) {
      return null;
    }

    const runsNeeded = Math.max(1, Math.ceil(rooms.length * percentile));
    return ArrayUtils.getExpectedAtIndex(rooms, runsNeeded - 1);
  }
}
