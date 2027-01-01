import {
  EquipmentBaseItemMap,
  EquipmentBaseItem,
  NormalizedPercentage,
  RoomOnFloor,
  ArrayUtils,
} from "@speed-dungeon/common";
import { EquipmentAttributeRequirementsRunReport } from "./equipment-attribute-requirement-run-reporter.ts";

export interface RoomsAroundPercentile {
  before: RoomOnFloor;
  after: RoomOnFloor;
  weightOfAfter: NormalizedPercentage;
}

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
  // number was the equipment seen by a given percentile of the runs, which was
  // the room just before it, and where in between the two does the given percentile
  // lie.
  getRoomsAroundPercentile(
    baseItem: EquipmentBaseItem,
    percentile: NormalizedPercentage
  ): null | RoomsAroundPercentile {
    const rooms = this.firstSeenRoomsInOrder.get(baseItem);
    if (rooms === undefined) {
      return null;
    }

    const runCountToSeeAtPercentile = Math.max(1, Math.ceil(rooms.length * percentile));

    const roomAfterIndex = runCountToSeeAtPercentile - 1;

    const after = ArrayUtils.getExpectedAtIndex(rooms, roomAfterIndex);

    const isAfterRoom = (room: RoomOnFloor) =>
      room.floorNumber === after.floorNumber && room.roomNumber === after.roomNumber;

    const runCountBefore = rooms.findIndex(isAfterRoom);
    const runCountInAfter = rooms.filter(isAfterRoom).length;

    const before =
      runCountBefore === 0 ? after : ArrayUtils.getExpectedAtIndex(rooms, runCountBefore - 1);
    const weightOfAfter = (rooms.length * percentile - runCountBefore) / runCountInAfter;

    return {
      before,
      after,
      weightOfAfter,
    };
  }
}
