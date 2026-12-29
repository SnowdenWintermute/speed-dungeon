import { FloorNumber } from "@speed-dungeon/common";
import { BalancingStep } from "../balance-pipeline-step.ts";

interface MonsterAttackDamageDesignTargets {
  designedTurnsForMonsterToKillPlayerCharacterWithAttackAction: number;
  designedAverageMonsterHitChance: number;
  designedAveragePhysicalDamageReductionFromCharacterBaseArmor: number;
}

interface MeasuredPlayerCharacterAverageSurvivability {
  playerCharacterAverageHitPointsByFloor: Record<FloorNumber, number>;
  playerCharacterAverageEvasionByFloorBeforeEquipment: Record<FloorNumber, number>;
}

export type MonsterAttackDamageByFloor = Record<FloorNumber, number>;

export class MonsterAttackDamageBalanceStep implements BalancingStep<
  MonsterAttackDamageDesignTargets,
  MeasuredPlayerCharacterAverageSurvivability,
  MonsterAttackDamageByFloor
> {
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
