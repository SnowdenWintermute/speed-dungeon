import { iterateNumericEnum } from "../../utils/numeric-enum-iteration.js";

export enum CombatAttribute {
  Strength,
  Dexterity,
  Spirit,
  Vitality,

  Agility,
  ArmorClass,
  ArmorPenetration,
  Accuracy,
  Evasion,

  KineticCritEvasion,
  KineticCritDefense,
  MagicDefense, //
  PercentMagicalHealingReceivedModifier, //
  SpellPower, //
  BlockChance,
  BlockEffectiveness,
  ParryChance,
  CounterattackChance,

  MeleeCritMultiplier,
  MeleeCritChance,
  FlatMeleeKineticDamageModifier,
  FlatRangedKineticDamageModifier,
  LifestealPercentage, // percentage of damage dealt returned as hp

  Hp,
  Mp,
}

/** for...in over an attribute record is expensive as measured in balance analyzer
 and getting a combatant's attributes often needs to iterate them. So we now do
 for (const attribute of COMBAT_ATTRIBUTES) {} instead */
export const COMBAT_ATTRIBUTES = iterateNumericEnum(CombatAttribute);

export const CORE_ATTRIBUTES = [
  CombatAttribute.Dexterity,
  CombatAttribute.Spirit,
  CombatAttribute.Strength,
  CombatAttribute.Vitality,
  CombatAttribute.Agility,
];

export const ATTRIBUTE_POINT_ASSIGNABLE_ATTRIBUTES = [
  CombatAttribute.Strength,
  CombatAttribute.Dexterity,
  CombatAttribute.Spirit,
  CombatAttribute.Vitality,
  CombatAttribute.Agility,
] as const;

export type AttributePointAssignableAttributes =
  (typeof ATTRIBUTE_POINT_ASSIGNABLE_ATTRIBUTES)[number];

export const COMBAT_ATTRIBUTE_STRINGS: Record<CombatAttribute, string> = {
  [CombatAttribute.ArmorClass]: "Armor Class",
  [CombatAttribute.Dexterity]: "Dexterity",
  [CombatAttribute.Strength]: "Strength",
  [CombatAttribute.Spirit]: "Spirit",
  [CombatAttribute.Vitality]: "Vitality",
  [CombatAttribute.Agility]: "Agility",
  [CombatAttribute.Accuracy]: "Accuracy",
  [CombatAttribute.Evasion]: "Evasion",
  [CombatAttribute.Hp]: "HP",
  [CombatAttribute.Mp]: "MP",
  [CombatAttribute.ArmorPenetration]: "Armor Pen.",
  [CombatAttribute.KineticCritEvasion]: "Kinetic Crit Evasion",
  [CombatAttribute.KineticCritDefense]: "Kinetic Crit Defense",
  [CombatAttribute.MagicDefense]: "Magic Defense",
  [CombatAttribute.PercentMagicalHealingReceivedModifier]: "Healing Received Modifer",
  [CombatAttribute.SpellPower]: "Spell Power",
  [CombatAttribute.BlockChance]: "Block Chance",
  [CombatAttribute.BlockEffectiveness]: "Block Effectiveness",
  [CombatAttribute.ParryChance]: "Parry Chance",
  [CombatAttribute.CounterattackChance]: "Counterattack Chance",
  [CombatAttribute.MeleeCritMultiplier]: "Melee Crit Multiplier",
  [CombatAttribute.MeleeCritChance]: "Melee Crit Chance",
  [CombatAttribute.FlatMeleeKineticDamageModifier]: "Melee Kinetic Damage",
  [CombatAttribute.FlatRangedKineticDamageModifier]: "Ranged Kinetic Damage",
  [CombatAttribute.LifestealPercentage]: "Kinetic Lifesteal",
};

export const COMBAT_ATTRIBUTE_DESCRIPTIONS: Record<CombatAttribute, string> = {
  [CombatAttribute.ArmorPenetration]: "Negates a target's armor class.",
  [CombatAttribute.Accuracy]: "Chance to hit with melee and projectile abilities.",
  [CombatAttribute.ArmorClass]: "Reduces physical damage.",
  [CombatAttribute.Evasion]: "Chance to avoid being hit.",
  [CombatAttribute.Hp]: "If reduced to zero the combatant can no longer take actions.",
  [CombatAttribute.Mp]: "The primary resource for using abilities.",
  [CombatAttribute.Dexterity]:
    "Increases accuracy, crit chance of melee and projectile attacks, kinetic projectile damage, block and parry chance.",
  [CombatAttribute.Spirit]:
    "Increases mana, spell damage and magical healing received. Reduces magical damage received.",
  [CombatAttribute.Strength]:
    "Increases damage, crit chance, crit multiplier and armor penetration for melee attacks. Increases block, parry and counterattack chance.",
  [CombatAttribute.Vitality]:
    "Increases hit points and damage reduction on shield block. Reduces incoming crit damage from all sources.",
  [CombatAttribute.Agility]: `Increases evasion, speed, chance to avoid being crit, damage reduced on block and counterattack chance.`,
  [CombatAttribute.KineticCritEvasion]:
    "Chance to take normal damage instead of a critical strike from kinetic attacks",
  [CombatAttribute.KineticCritDefense]: "Reduced damage taken from kinetic critical strikes",
  [CombatAttribute.MagicDefense]: "Damage reduced from magical attacks",
  [CombatAttribute.PercentMagicalHealingReceivedModifier]: "Increases healing received",
  [CombatAttribute.SpellPower]: "Increases the damage or healing of magical abilities",
  [CombatAttribute.BlockChance]: "",
  [CombatAttribute.BlockEffectiveness]: "",
  [CombatAttribute.ParryChance]: "",
  [CombatAttribute.CounterattackChance]: "",
  [CombatAttribute.MeleeCritMultiplier]: "",
  [CombatAttribute.MeleeCritChance]: "",
  [CombatAttribute.FlatMeleeKineticDamageModifier]: "",
  [CombatAttribute.FlatRangedKineticDamageModifier]: "",
  [CombatAttribute.LifestealPercentage]: "",
};
