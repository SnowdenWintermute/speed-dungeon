import { FloorNumber, NormalizedPercentage } from "@speed-dungeon/common";
import { BalancingStep } from "../balance-pipeline-step.ts";
import { BalancingStepName } from "../step-names.ts";
import { PlayerCharacterAvailableAccuracyByFloor } from "./player-character-total-available-accuracy.ts";

interface PlayerCharacterAccuracyDesignTargets {
  allocationPercentage: NormalizedPercentage;
  hitChance: NormalizedPercentage;
}

export type AverageMonsterEvasionByFloor = Record<FloorNumber, number>;

export class MonsterEvasionBalanceStep implements BalancingStep<
  PlayerCharacterAccuracyDesignTargets,
  PlayerCharacterAvailableAccuracyByFloor,
  AverageMonsterEvasionByFloor
> {
  readonly name = BalancingStepName.MonsterEvasion;
  constructor(readonly designTargets: PlayerCharacterAccuracyDesignTargets) {}

  compute(player: PlayerCharacterAvailableAccuracyByFloor): AverageMonsterEvasionByFloor {
    // - derive expectedAccuracy in each encounter from
    //   (total available allocatable accuracy * designedAccuraceyAllocationPercentage)
    //   for all classes that don't tend to maximize tec for non-accuracy reasons (don't include bow users)
    throw new Error("Method not implemented.");
  }
}
