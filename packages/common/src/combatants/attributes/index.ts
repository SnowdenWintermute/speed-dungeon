import { iterateNumericEnum } from "../../utils/numeric-enum-iteration.js";

export enum CombatAttribute {
  Strength,
  Technique,
  Spirit,
  Fitness,

  ArmorClass,
  ArmorPenetration,
  Accuracy,
  Evasion,

  CritEvasion,
  CritDefense,
  MagicDefense,
  PercentMagicalHealingReceivedModifier,
  SpellPower,
  BlockChance,
  BlockEffectiveness,
  ParryChance,
  CounterattackChance,

  CritMultiplier,
  CritChance,

  FlatDamageModifier,
  LifestealPercentage, // percentage of damage dealt returned as hp

  Hp,
  Mp,
}

/** for...in over an attribute record is expensive as measured in balance analyzer
 and getting a combatant's attributes often needs to iterate them. So we now do
 for (const attribute of COMBAT_ATTRIBUTES) {} instead */
export const COMBAT_ATTRIBUTES = iterateNumericEnum(CombatAttribute);

export const CORE_ATTRIBUTES = [
  CombatAttribute.Strength,
  CombatAttribute.Technique,
  CombatAttribute.Spirit,
  CombatAttribute.Fitness,
];

export const ATTRIBUTE_POINT_ASSIGNABLE_ATTRIBUTES = [
  CombatAttribute.Strength,
  CombatAttribute.Technique,
  CombatAttribute.Spirit,
  CombatAttribute.Fitness,
] as const;

export type AttributePointAssignableAttributes =
  (typeof ATTRIBUTE_POINT_ASSIGNABLE_ATTRIBUTES)[number];

export const CHARACTER_SHEET_FIRST_PAGE_ATTRIBUTES = [
  CombatAttribute.Strength,
  CombatAttribute.Technique,
  CombatAttribute.Spirit,
  CombatAttribute.Fitness,
  CombatAttribute.ArmorClass,
  CombatAttribute.ArmorPenetration,
  CombatAttribute.Accuracy,
  CombatAttribute.Evasion,
];

export const CHARACTER_SHEET_SECOND_PAGE_ATTRIBUTES = [
  CombatAttribute.CritEvasion,
  CombatAttribute.CritDefense,
  CombatAttribute.MagicDefense,
  CombatAttribute.PercentMagicalHealingReceivedModifier,
  CombatAttribute.SpellPower,
  CombatAttribute.FlatDamageModifier,
  CombatAttribute.LifestealPercentage,
];

export const COMBAT_ATTRIBUTE_STRINGS: Record<CombatAttribute, string> = {
  [CombatAttribute.ArmorClass]: "Armor Class",
  [CombatAttribute.Technique]: "Technique",
  [CombatAttribute.Strength]: "Strength",
  [CombatAttribute.Spirit]: "Spirit",
  [CombatAttribute.Fitness]: "Fitness",
  [CombatAttribute.Accuracy]: "Accuracy",
  [CombatAttribute.Evasion]: "Evasion",
  [CombatAttribute.Hp]: "HP",
  [CombatAttribute.Mp]: "MP",
  [CombatAttribute.ArmorPenetration]: "Armor Pen.",
  [CombatAttribute.CritEvasion]: "Crit Evasion",
  [CombatAttribute.CritDefense]: "Crit Defense",
  [CombatAttribute.MagicDefense]: "Magic Defense",
  [CombatAttribute.PercentMagicalHealingReceivedModifier]: "Healing Received Modifer",
  [CombatAttribute.SpellPower]: "Spell Power",
  [CombatAttribute.BlockChance]: "Block Chance",
  [CombatAttribute.BlockEffectiveness]: "Block Effectiveness",
  [CombatAttribute.ParryChance]: "Parry Chance",
  [CombatAttribute.CounterattackChance]: "Counterattack Chance",
  [CombatAttribute.CritChance]: "Crit Chance",
  [CombatAttribute.CritMultiplier]: "Crit Multiplier",
  [CombatAttribute.FlatDamageModifier]: "Damage",
  [CombatAttribute.LifestealPercentage]: "Lifesteal",
};

export const COMBAT_ATTRIBUTE_DESCRIPTIONS: Record<CombatAttribute, string> = {
  [CombatAttribute.ArmorPenetration]: "Negates a target's armor class.",
  [CombatAttribute.Accuracy]: "Chance to hit with melee and projectile abilities.",
  [CombatAttribute.ArmorClass]: "Reduces physical damage.",
  [CombatAttribute.Evasion]: "Chance to avoid being hit.",
  [CombatAttribute.Hp]: "If reduced to zero the combatant can no longer take actions.",
  [CombatAttribute.Mp]: "The primary resource for using abilities.",
  [CombatAttribute.Technique]: "",
  [CombatAttribute.Spirit]: "",
  [CombatAttribute.Strength]: "",
  [CombatAttribute.Fitness]: "",
  [CombatAttribute.CritDefense]: "",
  [CombatAttribute.CritEvasion]: "",
  [CombatAttribute.MagicDefense]: "Damage reduced from magical attacks",
  [CombatAttribute.PercentMagicalHealingReceivedModifier]: "Increases healing received",
  [CombatAttribute.SpellPower]: "Increases the damage or healing of magical abilities",
  [CombatAttribute.BlockChance]: "",
  [CombatAttribute.BlockEffectiveness]: "",
  [CombatAttribute.ParryChance]: "",
  [CombatAttribute.CounterattackChance]: "",
  [CombatAttribute.CritChance]: "",
  [CombatAttribute.CritMultiplier]: "",
  [CombatAttribute.FlatDamageModifier]: "",
  [CombatAttribute.LifestealPercentage]: "",
};
