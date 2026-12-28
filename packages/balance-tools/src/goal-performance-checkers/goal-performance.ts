import { GoalPerformance } from "./index.ts";

export class PerformanceComparison {
  private constructor(
    readonly reachesHoldableSpecialty: boolean,
    readonly scoreDifference: number
  ) {}

  static between(before: GoalPerformance, after: GoalPerformance) {
    const wouldLeaveTheSpecialty =
      before.isWearingPreferredEquipment && !after.isWearingPreferredEquipment;
    if (wouldLeaveTheSpecialty) {
      return new PerformanceComparison(false, -1);
    }
    return new PerformanceComparison(
      !before.isWearingPreferredEquipment && after.isWearingPreferredEquipment,
      after.score - before.score
    );
  }

  isImprovement() {
    return this.reachesHoldableSpecialty || this.scoreDifference > 0;
  }

  beats(other: PerformanceComparison) {
    if (this.reachesHoldableSpecialty !== other.reachesHoldableSpecialty) {
      return this.reachesHoldableSpecialty;
    }
    return this.scoreDifference > other.scoreDifference;
  }
}
