import {
  Combatant,
  CombatAttribute,
  invariant,
  iterateNumericEnumKeyedRecord,
} from "@speed-dungeon/common";
import type {
  AttributePointAssignableAttributes,
  CombatantAttributeProperties,
  NormalizedPercentage,
} from "@speed-dungeon/common";
import { GoalPerformance } from "../goal-performance-checkers";

export class BestImprovementAttributeAllocationSolver {
  private attributeProperties: CombatantAttributeProperties;
  private availableDiscretionaryPointsCount: number;
  constructor(
    private combatant: Combatant,
    private computeCurrentGoalPerformance: () => GoalPerformance,
    private allocatableAttributes: readonly AttributePointAssignableAttributes[],
    allocationIntensity: NormalizedPercentage
  ) {
    this.attributeProperties = this.combatant.getCombatantProperties().attributeProperties;

    this.availableDiscretionaryPointsCount =
      BestImprovementAttributeAllocationSolver.computeAvailableAttributePoints(
        this.attributeProperties,
        allocationIntensity
      );

    invariant(
      this.allocatableAttributes.length > 0,
      "a goal with nothing to allocate to cannot improve"
    );
  }

  allocateDiscretionaryAttributesTowardsGoal() {
    if (this.availableDiscretionaryPointsCount < 1) {
      return;
    }

    const attributeBestContributingToGoalPerformance =
      this.getAttributeWithBestImprovementToGoalPerformance();

    if (attributeBestContributingToGoalPerformance === null) {
      return;
    }

    for (let allocated = 0; allocated < this.availableDiscretionaryPointsCount; allocated += 1) {
      this.attributeProperties.allocatePoint(attributeBestContributingToGoalPerformance.attribute);
    }
  }

  private getAttributeWithBestImprovementToGoalPerformance() {
    let bestImprovementAttributeOption: { attribute: CombatAttribute; score: number } | null = null;

    const performanceBefore = this.computeCurrentGoalPerformance();
    for (const attribute of this.allocatableAttributes) {
      const score = this.measureImprovement(
        attribute,
        performanceBefore.score,
        this.availableDiscretionaryPointsCount
      );
      const scoreIsPositive = score > 0;
      const scoreBeatsPreviousTry =
        bestImprovementAttributeOption === null || bestImprovementAttributeOption.score < score;

      if (scoreIsPositive && scoreBeatsPreviousTry) {
        bestImprovementAttributeOption = { attribute, score };
      }
    }

    return bestImprovementAttributeOption;
  }

  private measureImprovement(
    attribute: CombatAttribute,
    performanceBefore: number,
    availableDiscretionaryPointsCount: number
  ) {
    const currentAllocatedValue = this.attributeProperties.getAllocatedAttributes()[attribute];
    this.attributeProperties.setSpeccedAttributeValue(
      attribute,
      currentAllocatedValue + availableDiscretionaryPointsCount
    );
    const performanceAfter = this.computeCurrentGoalPerformance();
    this.attributeProperties.setSpeccedAttributeValue(attribute, currentAllocatedValue);

    return performanceAfter.score - performanceBefore;
  }

  static computeAvailableAttributePoints(
    attributeProperties: CombatantAttributeProperties,
    allocationIntensity: NormalizedPercentage
  ) {
    const unspent = attributeProperties.getUnspentPoints();
    const allocated = iterateNumericEnumKeyedRecord(
      attributeProperties.getAllocatedAttributes()
    ).reduce((sum, [_attribute, value]) => sum + value, 0);
    const target = Math.floor((unspent + allocated) * allocationIntensity);
    return Math.max(0, target - allocated);
  }
}
