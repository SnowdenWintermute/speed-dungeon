import { FloorNumber, NormalizedPercentage } from "@speed-dungeon/common";
import { BalancingStep } from "../../balance-pipeline-step.ts";
import { PlayerCharacterAvailableAccuracyByFloor } from "../player-character-total-available-accuracy.ts";
import { SimulatedDungeonRun } from "../../../simulated-dungeon-runs/index.ts";
import { MonsterEvasionStepRunReporter } from "./monster-evasion-step-run-reporter.ts";

interface PlayerCharacterAccuracyDesignTargets {
  accuracyAllocationPercentage: NormalizedPercentage;
  hitChance: NormalizedPercentage;
}

export type AverageMonsterEvasionByFloor = Record<FloorNumber, number>;

export class MonsterEvasionBalanceStep implements BalancingStep<
  PlayerCharacterAccuracyDesignTargets,
  PlayerCharacterAvailableAccuracyByFloor,
  AverageMonsterEvasionByFloor
> {
  constructor(readonly designTargets: PlayerCharacterAccuracyDesignTargets) {}

  compute(player: PlayerCharacterAvailableAccuracyByFloor): AverageMonsterEvasionByFloor {
    // - derive expectedAccuracy in each encounter from
    //   (total available allocatable accuracy * designedAccuraceyAllocationPercentage)
    //   for all classes that don't tend to maximize tec for non-accuracy reasons (don't include bow users)
    //

    const simulatedDungeonRun = new SimulatedDungeonRun(
      [],
      null,
      [],
      this.designTargets.accuracyAllocationPercentage,
      new MonsterEvasionStepRunReporter()
    ).simulateRun();
    throw new Error("Method not implemented.");
  }
}
