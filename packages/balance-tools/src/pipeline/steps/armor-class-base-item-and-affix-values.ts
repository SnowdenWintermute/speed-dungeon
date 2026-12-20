import {
  ArmorCategory,
  BodyArmor,
  FloorNumber,
  HeadGear,
  invariant,
  NormalizedPercentage,
  Shield,
} from "@speed-dungeon/common";
import { BalancingStep } from "../balance-pipeline-step.ts";
import { BalancingStepName } from "../step-names.ts";
import { MonsterAttackDamageByFloor } from "./monster-attack-damage.ts";

// CONSIDERATIONS
// - armor must offer more physical surivivability than hit points because hit points works against magic
//   but is this really true because armor and magic defenese multiply with base hp against their defended
//   damages
// - consider that healing is more effective on armored targets since it restores flat values. Each point of
//   hp is worth more on an armored target
// - because we are basing armor class affix value ranges off hit point affix value ranges, and those ranges
//   are already set before this step, it may turn out that in order to make the AC values equitable they
//   will be much larger than the base item AC values which we are setting based off designed base armor
//   damage reduction. If that is undesirable we could tune values to adjust it:
//     - Increase player HP per level, thereby making HP affixes give a lower percent of a player's total HP pool
//     - Decrease HP affix ranges
//     - Increase base armor set damage reduction values

export interface ArmorClassDesignTargets {
  baseArmorSetDamageReductions: {
    [ArmorCategory.Cloth]: NormalizedPercentage;
    [ArmorCategory.Leather]: NormalizedPercentage;
    [ArmorCategory.Mail]: NormalizedPercentage;
    [ArmorCategory.Plate]: NormalizedPercentage;
  };
  shieldAverageReductionBeforeBlocks: NormalizedPercentage;
  fullPlateMaxRollWithShieldReduction: NormalizedPercentage;
  headgearPercentOfFullArmorSetReduction: NormalizedPercentage;
  bodyArmorPercentOfFullArmorSetReduction: NormalizedPercentage;
  designedPercentOfMonsterAttacksAreMagical: NormalizedPercentage;
}

export interface ArmorClassPipelineStepInput {
  monsterAverageAttackDamageByFloor: MonsterAttackDamageByFloor;
  playerCharacterAverageHitPointsByFloor: Record<FloorNumber, number>;
  hitPointAffixValueRangesByTier: Record<number, { min: number; max: number }>;
}

export interface ArmorClassPipelineStepOutput {
  bodyArmorAverageBaseArmorClassValues: Record<BodyArmor, number>;
  headGearAverageBaseArmorClassValues: Record<HeadGear, number>;
  shieldAverageBaseArmorClassValues: Record<Shield, number>;
  flatArmorClassAffixValueRangesByTier: Record<number, { min: number; max: number }>;
  percentArmorClassAffixValueRangesByTier: Record<number, { min: number; max: number }>;
}

export class ArmorClassBaseItemAndAffixValuesBalanceStep implements BalancingStep<
  ArmorClassDesignTargets,
  ArmorClassPipelineStepInput,
  ArmorClassPipelineStepOutput
> {
  readonly name = BalancingStepName.ArmorClass;
  constructor(public designTargets: ArmorClassDesignTargets) {
    invariant(
      designTargets.headgearPercentOfFullArmorSetReduction +
        designTargets.bodyArmorPercentOfFullArmorSetReduction ===
        1,
      "headgear and body armor base armor contribution percentages should add up to 1"
    );
  }

  compute(input: ArmorClassPipelineStepInput): ArmorClassPipelineStepOutput {
    throw new Error("not implemented");
  }
}

// function armorClassFromIncomingDamageAndPercentReduction(
//   incomingDamage: number,
//   percentReduction: NormalizedPercentage
// ) {
//   return (
//     (ARMOR_CLASS_EQUATION_MODIFIER * incomingDamage * percentReduction) / (1 - percentReduction)
//   );
// }
