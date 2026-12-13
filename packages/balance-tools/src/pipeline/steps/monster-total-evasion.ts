import { FloorNumber, NormalizedPercentage } from "@speed-dungeon/common";
import { BalancingStep } from "../balance-pipeline-step.ts";
import { BalancingStepName } from "../step-names.ts";
import { PlayerCharacterTotalAvailableAccuracyByFloor } from "./player-character-total-available-accuracy.ts";

interface PlayerCharacterAccuracyDesignTargets {
  allocationPercentage: NormalizedPercentage;
  hitChance: NormalizedPercentage;
}

export type AverageMonsterTotalEvasionByFloor = Record<FloorNumber, number>;

export class MonsterTotalEvasionBalanceStep implements BalancingStep<
  PlayerCharacterAccuracyDesignTargets,
  PlayerCharacterTotalAvailableAccuracyByFloor,
  AverageMonsterTotalEvasionByFloor
> {
  readonly name = BalancingStepName.MonsterTotalEvasion;
  constructor(readonly designTargets: PlayerCharacterAccuracyDesignTargets) {}

  compute(
    playerTotal: PlayerCharacterTotalAvailableAccuracyByFloor
  ): AverageMonsterTotalEvasionByFloor {
    // - derive expectedAccuracy in each encounter from
    //   (total available allocatable accuracy * designedAccuraceyAllocationPercentage)
    //   for all classes that don't tend to maximize dex for non-accuracy reasons (don't include bow users)
    throw new Error("Method not implemented.");
  }
}
