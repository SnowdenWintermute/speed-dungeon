import {
  BaseItemAttributeRequirement,
  FloorNumber,
  NormalizedPercentage,
} from "@speed-dungeon/common";
import { BalancingStep } from "../balance-pipeline-step.ts";
import { BalancingStepName } from "../step-names.ts";

interface MonsterArmorClassDesignTargets {
  averageMonsterPhysicalDamageReductionPercentage: NormalizedPercentage;
}

export interface MonsterArmorClassPipelineStepOutput {
  averageAttackActionDamageOnTargetDummyByFloor: Record<FloorNumber, number>;
  averageMonsterArmorClassByFloor: Record<FloorNumber, number>;
}

export class MonsterArmorClassBalanceStep implements BalancingStep<
  MonsterArmorClassDesignTargets,
  // attribute requirements derived from offensive power study
  BaseItemAttributeRequirement[],
  MonsterArmorClassPipelineStepOutput
> {
  readonly name = BalancingStepName.MonsterArmorClass;
  constructor(readonly designTargets: MonsterArmorClassDesignTargets) {}

  compute(
    equipmentAttributeRequirements: BaseItemAttributeRequirement[]
  ): MonsterArmorClassPipelineStepOutput {
    // - declare a designedKineticDamageReductionPercentageFromAverageMonsterArmorClass
    // - find the average attack damage on target dummy a character can do room by room
    //   using the same simulated dungeon runs as the equipment attribute requiment derivations,
    //   making sure to include attribute requirements and newly calculated crit avoidance when testing for the goal performance in
    //   each encounter
    // - record an avgMosterTakenPerAttackActionByFloor
    // - derive monster armor class from avgMosterTakenPerAttackActionByFloor and
    //   designedKineticDamageReductionPercentageFromAverageMonsterArmorClass
    throw new Error("Method not implemented.");
  }
}
