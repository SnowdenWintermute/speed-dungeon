import {
  ArrayUtils,
  BasicRandomNumberGenerator,
  CombatAttribute,
  DEEPEST_FLOOR,
  FloorNumber,
  invariant,
  MapUtils,
  NormalizedPercentage,
  throwIfError,
} from "@speed-dungeon/common";
import { BalancingStep } from "../../balance-pipeline-step.ts";
import { SimulatedDungeonRun } from "../../../simulated-dungeon-runs/index.ts";
import {
  AverageCharacterAccuracyRunReporter,
  AveragePlayerCharacterAccuracyByFloor,
} from "./average-character-accuracy-run-reporter.ts";
import { GoalPerformanceChecker } from "../../../goal-performance-checkers/index.ts";
import { SimulatedDungeonRunCharacterProfileBuilder } from "../../../simulated-dungeon-runs/simulated-run-characters/simulated-dungeon-run-character-profile-builder.ts";

interface PlayerCharacterAccuracyDesignTargets {
  accuracyAllocationPercentage: NormalizedPercentage;
  hitChance: NormalizedPercentage;
}

export type AverageMonsterEvasionByFloor = Map<FloorNumber, number>;

export class MonsterEvasionBalanceStep implements BalancingStep<
  PlayerCharacterAccuracyDesignTargets,
  undefined,
  AverageMonsterEvasionByFloor
> {
  constructor(
    readonly designTargets: PlayerCharacterAccuracyDesignTargets,
    private runCount: number = 100
  ) {}

  compute(): AverageMonsterEvasionByFloor {
    const runAccuracies: AveragePlayerCharacterAccuracyByFloor[] = [];
    for (let runIndex = 0; runIndex < this.runCount; runIndex += 1) {
      const accuracies = this.getAverageAccuracyByFloorInSimulatedDungeonRun();
      runAccuracies.push(accuracies);
    }

    const accuraciesAcrossRuns = this.getAverageAccuraciesAcrossRuns(runAccuracies);

    const averageCharacterFloorOneAccuracy =
      this.requireAverageStartingAccuracy(accuraciesAcrossRuns);
    const averageAccuracyIncreaseByFloor =
      this.getAverageAccuracyIncreaseByFloor(accuraciesAcrossRuns);

    const result = new Map<FloorNumber, number>();
    for (let floorNumber = 1; floorNumber <= DEEPEST_FLOOR; floorNumber += 1) {
      const floorBonus = averageAccuracyIncreaseByFloor * (floorNumber - 1);
      const smoothedCharacterAccuracy = Math.round(averageCharacterFloorOneAccuracy + floorBonus);
      const hitChanceAsPercentage = 100 * this.designTargets.hitChance;
      const evasion = Math.max(0, smoothedCharacterAccuracy - hitChanceAsPercentage);

      result.set(floorNumber, Math.round(evasion));
    }

    return result;
  }

  private requireAverageStartingAccuracy(accuraciesByFloor: AveragePlayerCharacterAccuracyByFloor) {
    const startingFloorAverage = accuraciesByFloor.get(1);
    invariant(startingFloorAverage !== undefined);
    return startingFloorAverage;
  }

  // Average accuracy increases at a fairly constant rate, but is sometimes jittery.
  // The difference from floor 1 to 2 might be 5 accuracy, then from floor 2 to 3 only 3 accuracy.
  // Instead of basing the average evasion for monsters on each floor on this "jumpy" value,
  // we can get the average increase in accuracy per floor and base it off that. Characters will
  // then go through periods of being above or below average hit chance, which might be interesting.
  // -Mike, 12/30/2026
  private getAverageAccuracyIncreaseByFloor(
    accuraciesByFloor: AveragePlayerCharacterAccuracyByFloor
  ) {
    const increases: number[] = [];

    let previousFloorAverageAccuracy: number | null = null;
    for (const [floorNumber, averageAccuracy] of accuraciesByFloor) {
      if (previousFloorAverageAccuracy === null) {
        previousFloorAverageAccuracy = averageAccuracy;
        continue;
      }

      const difference = averageAccuracy - previousFloorAverageAccuracy;
      previousFloorAverageAccuracy = averageAccuracy;
      increases.push(difference);
    }

    return ArrayUtils.average(increases);
  }

  private getAverageAccuraciesAcrossRuns(
    runAccuracies: AveragePlayerCharacterAccuracyByFloor[]
  ): AveragePlayerCharacterAccuracyByFloor {
    const merged = new Map<FloorNumber, number[]>();
    runAccuracies.forEach((averageAccuracyByFloor) => {
      for (const [floor, averageAccuracy] of averageAccuracyByFloor) {
        MapUtils.getOrCreate(merged, floor, () => []).push(averageAccuracy);
      }
    });

    const result = new Map<FloorNumber, number>();
    for (const [floorNumber, averageRunAccuracies] of merged) {
      const average = ArrayUtils.average(averageRunAccuracies);
      result.set(floorNumber, Math.round(average));
    }

    return result;
  }

  private getAverageAccuracyByFloorInSimulatedDungeonRun() {
    return new SimulatedDungeonRun(
      [],
      null,
      this.createSimulatedCharacterProfiles(),
      this.designTargets.accuracyAllocationPercentage,
      new AverageCharacterAccuracyRunReporter()
    ).simulateRun();
  }

  private createSimulatedCharacterProfiles() {
    const partyCompositions = [
      [
        new SimulatedDungeonRunCharacterProfileBuilder()
          .warrior()
          .randomSupportClass()
          .twoHandMelee(),
        new SimulatedDungeonRunCharacterProfileBuilder()
          .rogue()
          .randomSupportClass()
          .twoHandRanged(),
        new SimulatedDungeonRunCharacterProfileBuilder().mage().randomSupportClass().shield(),
      ],
      [
        new SimulatedDungeonRunCharacterProfileBuilder().warrior().randomSupportClass().shield(),
        new SimulatedDungeonRunCharacterProfileBuilder().rogue().randomSupportClass(),
        new SimulatedDungeonRunCharacterProfileBuilder().mage().randomSupportClass(),
      ],
    ];

    const partyProfiles = throwIfError(
      ArrayUtils.chooseRandom(partyCompositions, new BasicRandomNumberGenerator())
    ).map((value) => value.build(this.goalPerformanceChecker, [CombatAttribute.Technique]));

    return partyProfiles;
  }

  private goalPerformanceChecker = new GoalPerformanceChecker((combatant, profile, _floor) => {
    const accuracy = combatant
      .getCombatantProperties()
      .attributeProperties.getAttributeValue(CombatAttribute.Accuracy);
    return {
      score: accuracy,
      isWearingPreferredEquipment: profile.isWearingPreferredHoldables(combatant),
    };
  });
}
