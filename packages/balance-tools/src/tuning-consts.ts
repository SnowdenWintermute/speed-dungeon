import { ArmorCategory, iterateNumericEnumKeyedRecord, ShieldSize } from "@speed-dungeon/common";
import type { NormalizedPercentage } from "@speed-dungeon/common";
import type { ArmorClassDesignTargets } from "./pipeline/steps/armor-class-base-item-and-affix-values.ts";

export const DESIGNED_HIT_CHANCE_FOR_AVERAGE_CHARACTER = 90;
export const DESIGNED_ACC_INVESTMENT_PERCENTAGE = 1 / 5;
export const DESIGNED_OFFENSIVE_ALLOCATION_PERCENTAGE: NormalizedPercentage = 0.6;
// only scales the armor class affixes, since "allocation" on gear means which affixes you select
// on that gear regardless of base item
export const DESIGNED_ARMOR_CLASS_ALLOCATION_PERCENTAGE = 0.4;

export const DESIGNED_MONSTER_ARMOR_CLASS_DAMAGE_REDUCTION_PERCENT = {
  LOW: 0.1,
  MED: 0.25,
  HIGH: 0.5,
};

export const AVERAGE_MONSTER_ARMOR_CLASS_DAMAGE_REDUCTION_PERCENT =
  DESIGNED_MONSTER_ARMOR_CLASS_DAMAGE_REDUCTION_PERCENT.LOW;

export const DESIGNED_MONSTER_HIT_CHANCE_ON_TARGETS = {
  INACURATE: 0.5,
  AVERAGE: 0.8,
  ACCURATE: 0.95,
};

export const DESIGNED_AVERAGE_ATTACK_ACTION_TURNS_TO_KILL_MONSTER = 4;
export const DESIGNED_AVERAGE_ATTACK_ACTION_TURNS_MONSTER_TO_KILL_PLAYER_CHARACTER = 5;

export const ARMOR_CLASS_PHYSICAL_DAMAGE_REDUCTION_DESIGN_TARGETS: ArmorClassDesignTargets = {
  baseArmorSetDamageReductions: {
    [ArmorCategory.Cloth]: 0.05,
    [ArmorCategory.Leather]: 0.1,
    [ArmorCategory.Mail]: 0.15,
    [ArmorCategory.Plate]: 0.2,
  },
  shieldSizeDamageReductions: {
    [ShieldSize.Small]: 0.05,
    [ShieldSize.Medium]: 0.1,
    [ShieldSize.Large]: 0.15,
  },
  designedPercentageOfCharactersWearingShields: 0.33,
  reductionFromHighestPossibleEquipmentArmorClass: 0.65,
  headgearPercentOfFullArmorSetReduction: 0.33,
  bodyArmorPercentOfFullArmorSetReduction: 0.67,
  designedPercentOfMonsterAttacksAreMagical: 0.33,
  // used as a scaling anchor for the ARMOR_CLASS_EQUATION_MODIFIER. We'll declare
  // what armor class some low level item should have, a cloth cap, how much damage it
  // should reduce, and how much damage a character wearing it is likely to take. That will
  // give us the modifier, and therefore we can derive the values for other armors.
  averageArmorClassOfLowestLevelHeadgear: 2,
};

const allArmorSetDesignedReductionValues = Object.values(
  ARMOR_CLASS_PHYSICAL_DAMAGE_REDUCTION_DESIGN_TARGETS.baseArmorSetDamageReductions
);

export const DESIGNED_AVERAGE_PLAYER_CHARACTER_DAMAGE_REDUCTION_FROM_WORN_ARMOR_BEFORE_AFFIXES =
  allArmorSetDesignedReductionValues.reduce((acc, curr) => acc + curr, 0) /
  allArmorSetDesignedReductionValues.length;

// target investment percentages (melee warrior)
// - damage - 6/10
//   - str - 4/10
//   - acc - 2/10
// - survivability - 3/10
//   - hp - 2/10
//   - eva/speed - 1/10
// - mana - 1/10
