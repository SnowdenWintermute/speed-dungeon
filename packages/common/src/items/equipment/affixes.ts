import { CombatAttribute } from "../../combatants/attributes/index.js";
import { EquipmentTrait, EquipmentTraitType } from "./equipment-traits/index.js";

export enum AffixCategory {
  Prefix,
  Suffix,
}

export const AFFIX_CATEGORY_STRINGS: Record<AffixCategory, string> = {
  [AffixCategory.Prefix]: "Prefix",
  [AffixCategory.Suffix]: "Suffix",
};

export interface WeightedAffixCategory {
  affixCategory: AffixCategory;
  weight: number;
}

export interface GuaranteedAffixes {
  slots: number;
  weightedCategories: WeightedAffixCategory[];
}

export enum AffixType {
  Mp,
  FlatArmorClass,
  Accuracy,
  PercentDamage,
  LifeSteal,
  Evasion,
  ArmorPenetration,
  Strength,
  Spirit,
  Technique,
  Fitness,
  Hp,
  FlatDamage,
  FlatWeaponDamage,
  Durability,
  PercentArmorClass,
}

export const AFFIX_TYPE_STRINGS: Record<AffixType, string> = {
  [AffixType.Mp]: "Mp",
  [AffixType.FlatArmorClass]: "FlatArmorClass",
  [AffixType.Accuracy]: "Accuracy",
  [AffixType.PercentDamage]: "PercentDamage",
  [AffixType.LifeSteal]: "LifeSteal",
  [AffixType.Evasion]: "Evasion",
  [AffixType.ArmorPenetration]: "ArmorPenetration",
  [AffixType.Strength]: "Strength",
  [AffixType.Spirit]: "Spirit",
  [AffixType.Technique]: "Technique",
  [AffixType.Fitness]: "Fitness",
  [AffixType.Hp]: "Hp",
  [AffixType.FlatDamage]: "FlatDamage",
  [AffixType.FlatWeaponDamage]: "FlatWeaponDamage",
  [AffixType.Durability]: "Durability",
  [AffixType.PercentArmorClass]: "PercentArmorClass",
};

// 4/3 offense/defense
export const PREFIX_TYPES = [
  AffixType.Mp, // offense
  AffixType.FlatArmorClass, // defense
  AffixType.Accuracy, // offense
  AffixType.PercentDamage, // offense
  AffixType.LifeSteal, // defense
  AffixType.Evasion, // defense
  AffixType.ArmorPenetration, // offense
] as const;

export type PrefixType = (typeof PREFIX_TYPES)[number];

// 5/3 offense/defense
export const SUFFIX_TYPES = [
  AffixType.Strength, // offense
  AffixType.Spirit, // offense
  AffixType.Technique, // offense
  AffixType.Fitness, // defense
  AffixType.Hp, // defense
  AffixType.FlatDamage, // offense
  AffixType.FlatWeaponDamage, // offense
  AffixType.Durability, // utility
  AffixType.PercentArmorClass, // defense
] as const;

export type SuffixType = (typeof SUFFIX_TYPES)[number];

export type TaggedAffixType =
  | { affixCategory: AffixCategory.Prefix; prefixType: PrefixType }
  | { affixCategory: AffixCategory.Suffix; suffixType: SuffixType };

export interface Affix {
  combatAttributes?: Partial<Record<CombatAttribute, number>>;
  equipmentTraits?: Partial<Record<EquipmentTraitType, EquipmentTrait>>;
  tier: number;
}

export type EquipmentAffixes = Partial<Record<AffixCategory, Partial<Record<AffixType, Affix>>>>;
