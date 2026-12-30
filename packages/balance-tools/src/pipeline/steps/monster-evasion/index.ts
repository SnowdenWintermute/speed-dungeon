import {
  ArrayUtils,
  BasicRandomNumberGenerator,
  CombatAttribute,
  FloorNumber,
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
  constructor(readonly designTargets: PlayerCharacterAccuracyDesignTargets) {}

  compute(): AverageMonsterEvasionByFloor {
    const runCount = 100;
    const runAccuracies: AveragePlayerCharacterAccuracyByFloor[] = [];
    for (let runIndex = 0; runIndex < runCount; runIndex += 1) {
      const accuracies = this.getAverageAccuracyByFloorInSimulatedDungeonRun();
      runAccuracies.push(accuracies);
    }

    const accuraciesAcrossRuns = this.getAverageAccuraciesAcrossRuns(runAccuracies);

    console.log(accuraciesAcrossRuns);

    // derive average monster evasions by floor
    // - get starting accuracy of players and the average
    //   increase per floor to allow for a smooth increase
    // - set avg monster evasion by floor to hit the average character
    //   hit chance targets

    return new Map();
  }

  private getAverageAccuraciesAcrossRuns(runAccuracies: AveragePlayerCharacterAccuracyByFloor[]) {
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
