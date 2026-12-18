import { FloorNumber } from "@speed-dungeon/common";
import { BalancingStep } from "../balance-pipeline-step.ts";
import { BalancingStepName } from "../step-names.ts";

interface MonsterHitPointsDesignTargets {
  turnsToKillMonsterWithAttackAction: number;
}

export interface MonsterHitPointsPipelineStepOutput {
  averageMonsterHitPointsByFloor: Record<FloorNumber, number>;
}

interface MonsterHitPointsBalanceStepInputs {
  // attribute requirements derived from offensive power study
  averageAttackActionDamageOnTargetDummyByFloor: Record<FloorNumber, number>;
}

export class MonsterHitPointsBalanceStep implements BalancingStep<
  MonsterHitPointsDesignTargets,
  MonsterHitPointsBalanceStepInputs,
  MonsterHitPointsPipelineStepOutput
> {
  readonly name = BalancingStepName.MonsterHitPoints;
  constructor(readonly designTargets: MonsterHitPointsDesignTargets) {}

  compute(inputs: MonsterHitPointsBalanceStepInputs): MonsterHitPointsPipelineStepOutput {
    // - declare a designedAverageAttackActionsToKillMonster
    // - derive the average monster's hp by floor based on the average damage on target dummys on that floor
    //    and the designedAverageAttackActionTurnsToKillMonster
    throw new Error("Method not implemented.");
  }
}
