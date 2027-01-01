import { ArrayUtils, FloorNumber, MapUtils, RoomNumber } from "@speed-dungeon/common";
import { CharacterDefensiveAffixAccessRunReport } from "./character-defensive-affix-access-run-reporter.ts";

export class CharacterSurvivabilityAsHitPointsFromDefensiveAffixesCalculator {
  compute(runReports: CharacterDefensiveAffixAccessRunReport[]) {
    const combinedSurivabilities = this.combineSurivivabilities(runReports);
    const averageCharacterSurvivabilityAsHitPointsByRoom =
      this.averageCombinedReports(combinedSurivabilities);
    const combinedAffixCounts = this.combineAffixCounts(runReports);
    const averageWornAffixCountsByRoom = this.averageCombinedReports(combinedAffixCounts);

    return { averageCharacterSurvivabilityAsHitPointsByRoom, averageWornAffixCountsByRoom };
  }

  private combineSurivivabilities(runReports: CharacterDefensiveAffixAccessRunReport[]) {
    const combined = new Map<FloorNumber, Map<RoomNumber, number[]>>();

    for (const report of runReports) {
      const { survivabilityFromAffixesAsHitPointsByRoom } = report;
      for (const [floor, rooms] of survivabilityFromAffixesAsHitPointsByRoom) {
        const existingRecordsOnFloor = MapUtils.getOrCreate(
          combined,
          floor,
          () => new Map<RoomNumber, number[]>()
        );

        for (const [roomNumber, characterSurvivabilitiesFromAffixesAsHitPoints] of rooms) {
          const existingRecordsForRoom = MapUtils.getOrCreate(
            existingRecordsOnFloor,
            roomNumber,
            () => []
          );

          for (const characterSurvivability of characterSurvivabilitiesFromAffixesAsHitPoints) {
            existingRecordsForRoom.push(characterSurvivability);
          }
        }
      }
    }

    return combined;
  }

  private combineAffixCounts(runReports: CharacterDefensiveAffixAccessRunReport[]) {
    const combined = new Map<FloorNumber, Map<RoomNumber, number[]>>();

    for (const report of runReports) {
      const { totalDefensiveAffixesWornCountByRoom } = report;
      for (const [floor, rooms] of totalDefensiveAffixesWornCountByRoom) {
        const existingRecordsOnFloor = MapUtils.getOrCreate(
          combined,
          floor,
          () => new Map<RoomNumber, number[]>()
        );

        for (const [roomNumber, characterWornAffixCount] of rooms) {
          const existingRecordsForRoom = MapUtils.getOrCreate(
            existingRecordsOnFloor,
            roomNumber,
            () => []
          );

          for (const affixCount of characterWornAffixCount) {
            existingRecordsForRoom.push(affixCount);
          }
        }
      }
    }

    return combined;
  }

  private averageCombinedReports(combined: Map<FloorNumber, Map<RoomNumber, number[]>>) {
    const averaged = new Map<FloorNumber, Map<RoomNumber, number>>();

    for (const [floorNumber, roomEntries] of combined) {
      const existingFloorEntry = MapUtils.getOrCreate(
        averaged,
        floorNumber,
        () => new Map<RoomNumber, number>()
      );

      for (const [roomNumber, recordsInRoom] of roomEntries) {
        const average = ArrayUtils.average(recordsInRoom);
        existingFloorEntry.set(roomNumber, average);
      }
    }

    return averaged;
  }
}
