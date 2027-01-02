import { FloorNumber, RoomNumber, RoomOnFloor } from "../aliases.js";
import { invariant } from "../utils/index.js";
import { MapUtils } from "../utils/map-utils.js";

export class DungeonRoomMap<V> {
  private valuesByFloor = new Map<FloorNumber, Map<RoomNumber, V>>();

  get({ floorNumber, roomNumber }: RoomOnFloor) {
    return this.valuesByFloor.get(floorNumber)?.get(roomNumber);
  }

  requireEntry(roomOnFloor: RoomOnFloor) {
    const option = this.get(roomOnFloor);
    invariant(option !== undefined, `expected entry for room on floor ${roomOnFloor}`);
    return option;
  }

  set({ floorNumber, roomNumber }: RoomOnFloor, value: V) {
    MapUtils.getOrCreate(this.valuesByFloor, floorNumber, () => new Map<RoomNumber, V>()).set(
      roomNumber,
      value
    );
  }

  getOrCreate({ floorNumber, roomNumber }: RoomOnFloor, createValue: () => V) {
    const rooms = MapUtils.getOrCreate(
      this.valuesByFloor,
      floorNumber,
      () => new Map<RoomNumber, V>()
    );
    return MapUtils.getOrCreate(rooms, roomNumber, createValue);
  }

  *entries(): Generator<[RoomOnFloor, V]> {
    for (const [floorNumber, rooms] of this.valuesByFloor) {
      for (const [roomNumber, value] of rooms) {
        yield [{ floorNumber, roomNumber }, value];
      }
    }
  }

  mapValues<T>(callback: (value: V) => T) {
    const result = new DungeonRoomMap<T>();

    for (const [room, value] of this.entries()) {
      result.set(room, callback(value));
    }
    return result;
  }
}
