import { ArrayUtils, DungeonRoomMap } from "@speed-dungeon/common";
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
    const combined = new DungeonRoomMap<number[]>();

    for (const report of runReports) {
      const { survivabilityFromAffixesAsHitPointsByRoom } = report;
      for (const [
        roomOnFloor,
        surivabilities,
      ] of survivabilityFromAffixesAsHitPointsByRoom.entries()) {
        combined.getOrCreate(roomOnFloor, () => []).push(...surivabilities);
      }
    }

    return combined;
  }

  private combineAffixCounts(runReports: CharacterDefensiveAffixAccessRunReport[]) {
    const combined = new DungeonRoomMap<number[]>();

    for (const report of runReports) {
      const { totalDefensiveAffixesWornCountByRoom } = report;
      for (const [
        roomOnFloor,
        defensiveAffixCounts,
      ] of totalDefensiveAffixesWornCountByRoom.entries()) {
        combined.getOrCreate(roomOnFloor, () => []).push(...defensiveAffixCounts);
      }
    }

    return combined;
  }

  private averageCombinedReports(combined: DungeonRoomMap<number[]>) {
    const averaged = new DungeonRoomMap<number>();

    for (const [roomOnFloor, roomEntries] of combined.entries()) {
      const average = ArrayUtils.average(roomEntries);
      averaged.set(roomOnFloor, average);
    }

    return averaged;
  }
}
