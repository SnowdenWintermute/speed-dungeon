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
  MagicDefense,
  HealingReceivedBonus,
  SpellPower,
  BlockChanceBonus,
  BlockEffectivenessBonus,
  ParryChanceBonus,
  CounterattackChanceBonus,

  MeleeCritMultiplierBonus,
  MeleeCritChanceBonus,
  MeleeKineticDamageBonus,
  RangedKineticDamageBonus,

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
  [CombatAttribute.HealingReceivedBonus]: "+ Healing Received",
  [CombatAttribute.SpellPower]: "Spell Power",
  [CombatAttribute.BlockChanceBonus]: "+ Block Chance",
  [CombatAttribute.BlockEffectivenessBonus]: "+ Block Effectiveness",
  [CombatAttribute.ParryChanceBonus]: "+ Parry Chance",
  [CombatAttribute.CounterattackChanceBonus]: "+ Counterattack Chance",
  [CombatAttribute.MeleeCritMultiplierBonus]: "+ Melee Crit Multiplier",
  [CombatAttribute.MeleeCritChanceBonus]: "+ Melee Crit Chance",
  [CombatAttribute.MeleeKineticDamageBonus]: "+ Melee Kinetic Damage",
  [CombatAttribute.RangedKineticDamageBonus]: "+ Ranged Kinetic Damage",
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
  [CombatAttribute.HealingReceivedBonus]: "Increases healing received",
  [CombatAttribute.SpellPower]: "Increases the damage or healing of magical abilities",
  [CombatAttribute.BlockChanceBonus]: "",
  [CombatAttribute.BlockEffectivenessBonus]: "",
  [CombatAttribute.ParryChanceBonus]: "",
  [CombatAttribute.CounterattackChanceBonus]: "",
  [CombatAttribute.MeleeCritMultiplierBonus]: "",
  [CombatAttribute.MeleeCritChanceBonus]: "",
  [CombatAttribute.MeleeKineticDamageBonus]: "",
  [CombatAttribute.RangedKineticDamageBonus]: "",
};
