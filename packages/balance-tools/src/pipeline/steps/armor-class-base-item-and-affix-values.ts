import { BodyArmor, HeadGear } from "@speed-dungeon/common";
import { BalancingStep } from "../balance-pipeline-step.ts";
import { BalancingStepName } from "../step-names.ts";
import { MonsterAttackDamageByFloor } from "./monster-attack-damage.ts";

export interface ArmorClassDesignTargets {
  clothBaseArmorSetReduction: number;
  leatherBaseArmorSetReduction: number;
  mailBaseArmorSetReduction: number;
  plateBaseArmorSetReduction: number;
  shieldAverageReductionBeforeBlocks: number;
  fullPlateMaxRollWithShieldReduction: number;
  survivabilityBonusFromBaseHeadgear: number;
  survivabilityBonusFromBaseBodyArmor: number;
  survivabilityBonusFromShieldArmor: number;
  survivabilityBonusFromSingleAffix: number;
}

export interface ArmorClassPipelineStepOutput {
  bodyArmorAverageBaseArmorClassValues: Record<BodyArmor, number>;
  headGearAverageBaseArmorClassValues: Record<HeadGear, number>;
  shieldAverageBaseArmorClassValues: Record<HeadGear, number>;
  flatArmorClassAffixValueRangesByTier: Record<number, { min: number; max: number }>;
  percentArmorClassAffixValueRangesByTier: Record<number, { min: number; max: number }>;
}

export class ArmorClassBaseItemAndAffixValuesBalanceStep implements BalancingStep<
  ArmorClassDesignTargets,
  MonsterAttackDamageByFloor,
  ArmorClassPipelineStepOutput
> {
  readonly name = BalancingStepName.MonsterAttackDamage;
  constructor(public designTargets: ArmorClassDesignTargets) {}

  compute(monsterAttackDamageByFloor: MonsterAttackDamageByFloor): ArmorClassPipelineStepOutput {
    throw new Error("not implemented");
  }
}
