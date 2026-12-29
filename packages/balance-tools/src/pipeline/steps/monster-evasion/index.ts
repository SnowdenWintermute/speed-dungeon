import {
  CombatantClass,
  CombatAttribute,
  EntityName,
  FloorNumber,
  NormalizedPercentage,
} from "@speed-dungeon/common";
import { BalancingStep } from "../../balance-pipeline-step.ts";
import { SimulatedDungeonRun } from "../../../simulated-dungeon-runs/index.ts";
import { AverageCharacterAccuracyRunReporter } from "./average-character-accuracy-run-reporter.ts";
import { SimulatedRunCharacterProfile } from "../../../simulated-dungeon-runs/simulated-run-characters/index.ts";
import { GoalPerformanceChecker } from "../../../goal-performance-checkers/index.ts";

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
    // - derive expectedAccuracy in each encounter from
    //   (total available allocatable accuracy * designedAccuraceyAllocationPercentage)
    //   for all classes that don't tend to maximize tec for non-accuracy reasons (don't include bow users)
    //

    const averageCharacterAccuracyByFloor = new SimulatedDungeonRun(
      [],
      null,
      [
        new SimulatedRunCharacterProfile(
          "testCharacter" as EntityName,
          CombatantClass.Warrior,
          null,
          new GoalPerformanceChecker((combatant, profile, floor) => {
            const accuracy = combatant
              .getCombatantProperties()
              .attributeProperties.getAttributeValue(CombatAttribute.Accuracy);
            return {
              score: accuracy,
              isWearingPreferredEquipment: profile.isWearingPreferredHoldables(combatant),
            };
          }),
          [CombatAttribute.Technique],
          null,
          null
        ),
      ],
      this.designTargets.accuracyAllocationPercentage,
      new AverageCharacterAccuracyRunReporter()
    ).simulateRun();

    console.log(averageCharacterAccuracyByFloor);

    return new Map();
  }
}
