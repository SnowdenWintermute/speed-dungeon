import {
  ArrayUtils,
  CombatantAttributeRecord,
  CombatantClass,
  CombatAttribute,
  FloorNumber,
  initializeCombatAttributeRecord,
  iterateNumericEnumKeyedRecord,
  MapUtils,
  RoomNumber,
  RoomOnFloor,
} from "@speed-dungeon/common";
import { EquipmentAttributeRequirementsRunReport } from "./equipment-attribute-requirement-run-reporter.ts";

export class AverageCombatantAttributesInRoomCalculator {
  private averaged: Map<
    FloorNumber,
    Map<RoomNumber, Map<CombatantClass, CombatantAttributeRecord>>
  >;

  constructor(runReports: EquipmentAttributeRequirementsRunReport[]) {
    const combined = this.combineReports(runReports);
    this.averaged = this.averageCombinedReports(combined);
  }

  getAverageCombatantAttributeInRoom(combatantClass: CombatantClass, roomOnFloor: RoomOnFloor) {
    const { floorNumber, roomNumber } = roomOnFloor;
    const exactMatchOption = this.averaged.get(floorNumber)?.get(roomNumber)?.get(combatantClass);
    if (exactMatchOption) {
      return exactMatchOption;
    }

    // if attributes weren't recorded in that room, try previous rooms
    let previousRoomOption = this.getPreviousRoom(roomOnFloor);
    while (previousRoomOption !== null) {
      const recordsOption = this.averaged
        .get(previousRoomOption.floorNumber)
        ?.get(previousRoomOption.roomNumber)
        ?.get(combatantClass);
      if (recordsOption) {
        return recordsOption;
      }
      previousRoomOption = this.getPreviousRoom(previousRoomOption);
    }

    return null;
  }

  private getPreviousRoom(roomOnFloor: RoomOnFloor) {
    const { floorNumber, roomNumber } = roomOnFloor;

    if (roomNumber > 1) {
      return { floorNumber, roomNumber: roomNumber - 1 };
    } else {
      const previousFloorNumber = floorNumber - 1;
      const previousFloorRecords = this.averaged.get(previousFloorNumber);
      if (!previousFloorRecords) {
        return null;
      }
      const lastRoomInPreviousFloor = ArrayUtils.max([...previousFloorRecords.keys()]);
      return { floorNumber: floorNumber - 1, roomNumber: lastRoomInPreviousFloor };
    }
  }

  private averageCombinedReports(
    combined: Map<FloorNumber, Map<RoomNumber, Map<CombatantClass, CombatantAttributeRecord[]>>>
  ) {
    const averaged = new Map<
      FloorNumber,
      Map<RoomNumber, Map<CombatantClass, CombatantAttributeRecord>>
    >();

    for (const [floorNumber, roomEntries] of combined) {
      const existingFloorEntry = MapUtils.getOrCreate(
        averaged,
        floorNumber,
        () => new Map<RoomNumber, Map<CombatantClass, CombatantAttributeRecord>>()
      );
      for (const [roomNumber, roomEntry] of roomEntries) {
        const existingRoomEntry = MapUtils.getOrCreate(
          existingFloorEntry,
          roomNumber,
          () => new Map<CombatantClass, CombatantAttributeRecord>()
        );
        for (const [combatantClass, attributeRecordsInRoom] of roomEntry) {
          const averageAttributes = this.averageAttributeRecords(attributeRecordsInRoom);
          existingRoomEntry.set(combatantClass, averageAttributes);
        }
      }
    }

    return averaged;
  }

  private averageAttributeRecords(records: CombatantAttributeRecord[]) {
    const entriesByAttribute = new Map<CombatAttribute, number[]>();
    for (const record of records) {
      for (const [attribute, value] of iterateNumericEnumKeyedRecord(record)) {
        MapUtils.getOrCreate(entriesByAttribute, attribute, () => []).push(value);
      }
    }

    const averaged = initializeCombatAttributeRecord();
    for (const [attribute, entries] of entriesByAttribute) {
      const average = ArrayUtils.average(entries);
      averaged[attribute] = average;
    }

    return averaged;
  }

  private combineReports(runReports: EquipmentAttributeRequirementsRunReport[]) {
    const combined = new Map<
      FloorNumber,
      Map<RoomNumber, Map<CombatantClass, CombatantAttributeRecord[]>>
    >();

    for (const report of runReports) {
      const { attributesByRoom } = report;
      for (const [floor, rooms] of attributesByRoom) {
        const existingRecordsOnFloor = MapUtils.getOrCreate(
          combined,
          floor,
          () => new Map<RoomNumber, Map<CombatantClass, CombatantAttributeRecord[]>>()
        );
        for (const [roomNumber, combatantClassTaggedAttributes] of rooms) {
          const existingRecordsForRoom = MapUtils.getOrCreate(
            existingRecordsOnFloor,
            roomNumber,
            () => new Map<CombatantClass, CombatantAttributeRecord[]>()
          );

          for (const { mainClass, attributes } of combatantClassTaggedAttributes) {
            const existingRecordsForCombatantClass = MapUtils.getOrCreate(
              existingRecordsForRoom,
              mainClass,
              () => []
            );

            existingRecordsForCombatantClass.push(attributes);
          }
        }
      }
    }

    return combined;
  }
}
