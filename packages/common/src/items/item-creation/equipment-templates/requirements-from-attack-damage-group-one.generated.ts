// GENERATED FILE — do not edit by hand.
// Source: the attack-damage-group-one study in packages/balance-tools
// Regenerate: run that study and press "generate equipment requirements"
import {
  BodyArmor,
  CombatAttribute,
  EquipmentType,
  HeadGear,
  Shield,
  TwoHandedMeleeWeapon,
  TwoHandedRangedWeapon,
} from "./game-data-dependencies.js";
import type { EquipmentRequirementEntry } from "./game-data-dependencies.js";

export const EQUIPMENT_REQUIREMENTS_FROM_ATTACK_DAMAGE_GROUP_ONE: EquipmentRequirementEntry[] = [
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.LeatherVest,
    },
    requirements: { [CombatAttribute.Technique]: 22 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.HardLeather,
    },
    requirements: { [CombatAttribute.Technique]: 29 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.StuddedLeather,
    },
    requirements: { [CombatAttribute.Technique]: 39 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.DemonsaurLeather,
    },
    requirements: { [CombatAttribute.Technique]: 55 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.Eyepatch,
    },
    requirements: { [CombatAttribute.Technique]: 2 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.LeatherHat,
    },
    requirements: { [CombatAttribute.Technique]: 22 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.LeatherHelm,
    },
    requirements: { [CombatAttribute.Technique]: 32 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.DemonsaurHelm,
    },
    requirements: { [CombatAttribute.Technique]: 56 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.RingMail,
    },
    requirements: { [CombatAttribute.Strength]: 10 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.ChainMail,
    },
    requirements: { [CombatAttribute.Strength]: 15, [CombatAttribute.Technique]: 18 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.SplintMail,
    },
    requirements: { [CombatAttribute.Strength]: 23, [CombatAttribute.Technique]: 25 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.FeatherMail,
    },
    requirements: { [CombatAttribute.Technique]: 28 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.OhmushellMail,
    },
    requirements: { [CombatAttribute.Strength]: 35, [CombatAttribute.Technique]: 34 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.Skullcap,
    },
    requirements: { [CombatAttribute.Strength]: 13, [CombatAttribute.Technique]: 17 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.Coif,
    },
    requirements: { [CombatAttribute.Strength]: 22, [CombatAttribute.Technique]: 24 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.OhmushellMask,
    },
    requirements: { [CombatAttribute.Strength]: 29, [CombatAttribute.Technique]: 29 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.BreastPlate,
    },
    requirements: { [CombatAttribute.Strength]: 14 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.FieldPlate,
    },
    requirements: { [CombatAttribute.Strength]: 27 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.GothicPlate,
    },
    requirements: { [CombatAttribute.Strength]: 37 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.FullPlate,
    },
    requirements: { [CombatAttribute.Strength]: 52 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.Circlet,
    },
    requirements: { [CombatAttribute.Strength]: 10 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.Crown,
    },
    requirements: { [CombatAttribute.Strength]: 27 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.FullHelm,
    },
    requirements: { [CombatAttribute.Strength]: 42 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.GreatHelm,
    },
    requirements: { [CombatAttribute.Strength]: 54 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.BoStaff,
    },
    requirements: { [CombatAttribute.Strength]: 2, [CombatAttribute.Technique]: 1 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.Bardiche,
    },
    requirements: { [CombatAttribute.Strength]: 14, [CombatAttribute.Technique]: 8 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.Maul,
    },
    requirements: { [CombatAttribute.Strength]: 34 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.ElementalStaff,
    },
    requirements: { [CombatAttribute.Strength]: 35, [CombatAttribute.Technique]: 21 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.Trident,
    },
    requirements: { [CombatAttribute.Strength]: 41, [CombatAttribute.Technique]: 23 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.GreatAxe,
    },
    requirements: { [CombatAttribute.Strength]: 50, [CombatAttribute.Technique]: 29 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.GravityHammer,
    },
    requirements: { [CombatAttribute.Strength]: 53 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedRangedWeapon,
      baseItemType: TwoHandedRangedWeapon.ShortBow,
    },
    requirements: { [CombatAttribute.Technique]: 2 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedRangedWeapon,
      baseItemType: TwoHandedRangedWeapon.RecurveBow,
    },
    requirements: { [CombatAttribute.Technique]: 22 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedRangedWeapon,
      baseItemType: TwoHandedRangedWeapon.CompositeBow,
    },
    requirements: { [CombatAttribute.Technique]: 30 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedRangedWeapon,
      baseItemType: TwoHandedRangedWeapon.MilitaryBow,
    },
    requirements: { [CombatAttribute.Technique]: 53 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.Shield,
      baseItemType: Shield.Buckler,
    },
    requirements: { [CombatAttribute.Technique]: 13 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.Shield,
      baseItemType: Shield.LanternShield,
    },
    requirements: { [CombatAttribute.Strength]: 17, [CombatAttribute.Technique]: 19 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.Shield,
      baseItemType: Shield.AncientBuckler,
    },
    requirements: { [CombatAttribute.Technique]: 33 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.Shield,
      baseItemType: Shield.Pavise,
    },
    requirements: { [CombatAttribute.Strength]: 24 },
  },
  {
    baseItem: {
      equipmentType: EquipmentType.Shield,
      baseItemType: Shield.TowerShield,
    },
    requirements: { [CombatAttribute.Strength]: 41 },
  },
];
