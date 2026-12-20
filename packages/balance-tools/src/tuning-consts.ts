import { NormalizedPercentage } from "@speed-dungeon/common";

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

export const ARMOR_CLASS_PHYSICAL_DAMAGE_REDUCTION_DESIGN_TARGETS = {
  clothBaseArmorSetReduction: 0.05,
  leatherBaseArmorSetReduction: 0.1,
  mailBaseArmorSetReduction: 0.15,
  plateBaseArmorSetReduction: 0.2,
  shieldAverageReductionBeforeBlocks: 0.1,
  fullPlateMaxRollWithShieldReduction: 0.65,
  survivabilityBonusFromBaseHeadgear: number;
  survivabilityBonusFromBaseBodyArmor: number;
  survivabilityBonusFromShieldArmor: number;
  survivabilityBonusFromSingleAffix: number;
};

const allArmorSetDesignedReductionValues = [
  ARMOR_CLASS_PHYSICAL_DAMAGE_REDUCTION_DESIGN_TARGETS.clothBaseArmorSetReduction,
  ARMOR_CLASS_PHYSICAL_DAMAGE_REDUCTION_DESIGN_TARGETS.leatherBaseArmorSetReduction,
  ARMOR_CLASS_PHYSICAL_DAMAGE_REDUCTION_DESIGN_TARGETS.mailBaseArmorSetReduction,
  ARMOR_CLASS_PHYSICAL_DAMAGE_REDUCTION_DESIGN_TARGETS.plateBaseArmorSetReduction,
];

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
