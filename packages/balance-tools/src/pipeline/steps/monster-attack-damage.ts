import { FloorNumber } from "@speed-dungeon/common";
import { BalancingStep } from "../balance-pipeline-step.ts";
import { BalancingStepName } from "../step-names.ts";

interface MonsterAttackDamageDesignTargets {
  designedTurnsForMonsterToKillPlayerCharacterWithAttackAction: number;
  designedAverageMonsterHitChance: number;
  designedAveragePhysicalDamageReductionFromCharacterBaseArmor: number;
}

interface MeasuredPlayerCharacterAverageSurvivability {
  playerCharacterAverageSurvivabilityByFloor: Record<FloorNumber, number>;
  playerCharacterAverageEvasionByFloorBeforeEquipment: Record<FloorNumber, number>;
}

export type MonsterAttackDamageByFloor = Record<FloorNumber, number>;

export class MonsterAttackDamageBalanceStep implements BalancingStep<
  MonsterAttackDamageDesignTargets,
  MeasuredPlayerCharacterAverageSurvivability,
  MonsterAttackDamageByFloor
> {
  readonly name = BalancingStepName.MonsterAttackDamage;
  constructor(public designTargets: MonsterAttackDamageDesignTargets) {}

  compute(
    measuredPlayerCharacterAverageSurvivability: MeasuredPlayerCharacterAverageSurvivability
  ): MonsterAttackDamageByFloor {
    // - derive the average attack damage from designedAverageTurnsMonsterToKillCharacterWithAttack,
    //   averagePlayerCharacterHitPoints, designedAveragePhysicalDamageReductionFromCharacterBaseArmor
    //   and designedMonsterHitChance
    throw new Error("not implemented");
  }
}
