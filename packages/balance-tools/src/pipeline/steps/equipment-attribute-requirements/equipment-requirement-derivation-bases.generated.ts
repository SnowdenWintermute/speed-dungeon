// GENERATED FILE — do not edit by hand.
// Source: packages/balance-tools/game-data.xlsx
// Regenerate: yarn workspace @speed-dungeon/balance-tools sync
import {
  BodyArmor,
  CombatAttribute,
  CombatantClass,
  EquipmentType,
  HeadGear,
  OneHandedMeleeWeapon,
  Shield,
  TwoHandedMeleeWeapon,
  TwoHandedRangedWeapon,
} from "@speed-dungeon/common";
import type { EquipmentRequirementDerivationBasis } from "./equipment-attribute-requirement-basis.ts";

export const EQUIPMENT_REQUIREMENT_DERIVATION_BASES: EquipmentRequirementDerivationBasis[] = [
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.Cloak,
    },
    attribute: CombatAttribute.Spirit,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.Robe,
    },
    attribute: CombatAttribute.Spirit,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.OfficersRobe,
    },
    attribute: CombatAttribute.Spirit,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.MageRobe,
    },
    attribute: CombatAttribute.Spirit,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.Bandana,
    },
    attribute: CombatAttribute.Spirit,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.PaddedCap,
    },
    attribute: CombatAttribute.Spirit,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.Ribbon,
    },
    attribute: CombatAttribute.Spirit,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.WizardHat,
    },
    attribute: CombatAttribute.Spirit,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.66,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.LeatherVest,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Rogue,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.HardLeather,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Rogue,
    availabilityPercentile: 0.4,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.StuddedLeather,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Rogue,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.DemonsaurLeather,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Rogue,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.Eyepatch,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Rogue,
    availabilityPercentile: 0,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.LeatherHat,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Rogue,
    availabilityPercentile: 0.33,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.LeatherHelm,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Rogue,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.DemonsaurHelm,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Rogue,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.RingMail,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.RingMail,
    },
    attribute: CombatAttribute.Spirit,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.25,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.ChainMail,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.ChainMail,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.SplintMail,
    },
    attribute: CombatAttribute.Spirit,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.25,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.SplintMail,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.SplintMail,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.FeatherMail,
    },
    attribute: CombatAttribute.Spirit,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.66,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.FeatherMail,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.66,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.OhmushellMail,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.OhmushellMail,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.Skullcap,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.Skullcap,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.Coif,
    },
    attribute: CombatAttribute.Spirit,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.25,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.Coif,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.Coif,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.OhmushellMask,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.OhmushellMask,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.BreastPlate,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.66,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.FieldPlate,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.GothicPlate,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.75,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.BodyArmor,
      baseItemType: BodyArmor.FullPlate,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.75,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.Circlet,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.Crown,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.FullHelm,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.75,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.HeadGear,
      baseItemType: HeadGear.GreatHelm,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.75,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.Club,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.1,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.Mace,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.33,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.Morningstar,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.33,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.WarHammer,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.33,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.ShortSword,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.2,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.ShortSword,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.2,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.Blade,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.2,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.Blade,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.2,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.BroadSword,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.2,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.BroadSword,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.2,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.BastardSword,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.2,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.BastardSword,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.2,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.Dagger,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.Dagger,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.Rapier,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.2,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.Rapier,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.2,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.ShortSpear,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.2,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.ShortSpear,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.2,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.RuneSword,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.25,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.RuneSword,
    },
    attribute: CombatAttribute.Spirit,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.25,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.EtherBlade,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.25,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.EtherBlade,
    },
    attribute: CombatAttribute.Spirit,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.25,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.IceBlade,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.25,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.IceBlade,
    },
    attribute: CombatAttribute.Spirit,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.25,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.MapleWand,
    },
    attribute: CombatAttribute.Spirit,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.25,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.WillowWand,
    },
    attribute: CombatAttribute.Spirit,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.25,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.YewWand,
    },
    attribute: CombatAttribute.Spirit,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.25,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.OneHandedMeleeWeapon,
      baseItemType: OneHandedMeleeWeapon.RoseWand,
    },
    attribute: CombatAttribute.Spirit,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.25,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.BoStaff,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.BoStaff,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.Spear,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.Bardiche,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.Bardiche,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.SplittingMaul,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.SplittingMaul,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.Maul,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.BattleAxe,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.BattleAxe,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.Glaive,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.Glaive,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.ElementalStaff,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.ElementalStaff,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.Trident,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.Trident,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.GreatAxe,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.GreatAxe,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.GravityHammer,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.75,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.ElmStaff,
    },
    attribute: CombatAttribute.Spirit,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.25,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.MahoganyStaff,
    },
    attribute: CombatAttribute.Spirit,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.25,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedMeleeWeapon,
      baseItemType: TwoHandedMeleeWeapon.EbonyStaff,
    },
    attribute: CombatAttribute.Spirit,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.25,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedRangedWeapon,
      baseItemType: TwoHandedRangedWeapon.ShortBow,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Rogue,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedRangedWeapon,
      baseItemType: TwoHandedRangedWeapon.RecurveBow,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Rogue,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedRangedWeapon,
      baseItemType: TwoHandedRangedWeapon.CompositeBow,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Rogue,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedRangedWeapon,
      baseItemType: TwoHandedRangedWeapon.MilitaryBow,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Rogue,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedRangedWeapon,
      baseItemType: TwoHandedRangedWeapon.EtherBow,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.25,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.TwoHandedRangedWeapon,
      baseItemType: TwoHandedRangedWeapon.EtherBow,
    },
    attribute: CombatAttribute.Spirit,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.25,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.Shield,
      baseItemType: Shield.Buckler,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.33,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.Shield,
      baseItemType: Shield.LanternShield,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.Shield,
      baseItemType: Shield.LanternShield,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.Shield,
      baseItemType: Shield.AncientBuckler,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Mage,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.Shield,
      baseItemType: Shield.CabinetDoor,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.1,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.Shield,
      baseItemType: Shield.CabinetDoor,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.1,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.Shield,
      baseItemType: Shield.Heater,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.Shield,
      baseItemType: Shield.Heater,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.Shield,
      baseItemType: Shield.Aspis,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.Shield,
      baseItemType: Shield.Aspis,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.Shield,
      baseItemType: Shield.KiteShield,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.Shield,
      baseItemType: Shield.KiteShield,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.Shield,
      baseItemType: Shield.GothicShield,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.Shield,
      baseItemType: Shield.GothicShield,
    },
    attribute: CombatAttribute.Technique,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.Shield,
      baseItemType: Shield.Pavise,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.5,
  },
  {
    baseItem: {
      equipmentType: EquipmentType.Shield,
      baseItemType: Shield.TowerShield,
    },
    attribute: CombatAttribute.Strength,
    mainClass: CombatantClass.Warrior,
    availabilityPercentile: 0.5,
  },
];
