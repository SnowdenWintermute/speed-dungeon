import { Percentage } from "../../aliases.js";
import { ArrayUtils } from "../../utils/array-utils.js";
import { AbilityTreeAbility } from "../../abilities/index.js";
import { CombatantTraitType } from "./trait-types.js";

export const BIOAVAILABILITY_PERCENTAGE_BONUS_PER_TRAIT_LEVEL: Percentage = 50;
export const EXTRA_CONSUMABLES_STORAGE_PER_TRAIT_LEVEL = 20;

export const PARRY_TRAIT_CHANCE_BY_RANK = new Map<number, number>([
  // [1, 1.04],
  [1, 0.04],
  [2, 0.08],
  [3, 0.12],
]);

export const COUNTERATTACK_TRAIT_CHANCE_BY_RANK = new Map<number, number>([
  // [1, 1.03],
  [1, 0.03],
  [2, 0.06],
  [3, 0.09],
]);

export const MELEE_LIFESTEAL_TRAIT_PERCENTAGE_BY_RANK = new Map<number, number>([
  // [1, 1.03],
  [1, 50],
  [2, 75],
  [3, 100],
]);

export class CombatantTraitDescription {
  public readonly descriptionsByLevel: string[];
  public readonly name: string;
  public readonly maxLevel: number;
  public readonly isAllocatable: boolean;
  public readonly summary: string;
  public readonly flavorText?: string;
  public readonly prerequisiteAbilities?: AbilityTreeAbility[];
  constructor(config: {
    name: string;
    maxLevel: number;
    isAllocatable: boolean;
    summary: string;
    createDescriptionsByLevel: (traitDescription: CombatantTraitDescription) => string[];
    flavorText?: string;
    prerequisiteAbilities?: AbilityTreeAbility[];
  }) {
    this.name = config.name;
    this.summary = config.summary;
    this.maxLevel = config.maxLevel;
    this.isAllocatable = config.isAllocatable;
    this.flavorText = config.flavorText;
    this.prerequisiteAbilities = config.prerequisiteAbilities;

    this.descriptionsByLevel = config.createDescriptionsByLevel(this);
  }
}

export const COMBATANT_TRAIT_DESCRIPTIONS: Record<CombatantTraitType, CombatantTraitDescription> = {
  [CombatantTraitType.HpBioavailability]: new CombatantTraitDescription({
    name: "HP Bioavailability",
    maxLevel: 2,
    isAllocatable: false,
    summary: "Increases effectiveness of green autoinjectors",
    createDescriptionsByLevel: (self) => {
      const toReturn = ArrayUtils.createFilledWithSequentialNumbers(self.maxLevel, 1).map(
        (level) =>
          `Effectiveness increased by ${BIOAVAILABILITY_PERCENTAGE_BONUS_PER_TRAIT_LEVEL * level}%`
      );
      return toReturn;
    },
  }),
  [CombatantTraitType.MpBioavailability]: new CombatantTraitDescription({
    name: "MP Bioavailability",
    maxLevel: 2,
    isAllocatable: false,
    summary: "Increases effectiveness of blue autoinjectors",
    createDescriptionsByLevel: (self) => {
      const toReturn = ArrayUtils.createFilledWithSequentialNumbers(self.maxLevel, 1).map(
        (level) =>
          `Effectiveness increased by ${BIOAVAILABILITY_PERCENTAGE_BONUS_PER_TRAIT_LEVEL * level}%`
      );
      return toReturn;
    },
  }),
  [CombatantTraitType.Undead]: new CombatantTraitDescription({
    name: "Undead",
    maxLevel: 1,
    isAllocatable: false,
    summary: "Takes damage from healing magic",
    createDescriptionsByLevel: (self) => [],
  }),
  [CombatantTraitType.ExtraHotswapSlot]: new CombatantTraitDescription({
    name: "Stay Strapped",
    maxLevel: 1,
    isAllocatable: false,
    summary: "Adds an additional weapon swap slot",
    createDescriptionsByLevel: (self) => [],
  }),
  [CombatantTraitType.CanConvertToShardsManually]: new CombatantTraitDescription({
    name: "Disassembler",
    maxLevel: 1,
    isAllocatable: false,
    summary: "Allows converting items to shards without the use of machines",
    createDescriptionsByLevel: (self) => [],
  }),
  [CombatantTraitType.ExtraConsumablesStorage]: new CombatantTraitDescription({
    name: "Magical Minibag",
    maxLevel: 1,
    isAllocatable: false,
    summary: "Provides extra storage for consumables",
    createDescriptionsByLevel: (self) => [],
  }),
  [CombatantTraitType.IsTameable]: new CombatantTraitDescription({
    name: "Tameable",
    maxLevel: 1,
    isAllocatable: false,
    summary: "This creature can be conviced to join your pack with the Tame Pet action",
    createDescriptionsByLevel: (self) => [],
  }),
  [CombatantTraitType.Flyer]: new CombatantTraitDescription({
    name: "Flyer",
    maxLevel: 1,
    isAllocatable: false,
    summary: "This creature can be conviced to join your pack with the Tame Pet action",
    createDescriptionsByLevel: (self) => [],
  }),
  [CombatantTraitType.Passive]: new CombatantTraitDescription({
    name: "Passive",
    maxLevel: 1,
    isAllocatable: false,
    summary: "Can not take turns or perform actions",
    createDescriptionsByLevel: (self) => [],
  }),
  [CombatantTraitType.CanNotBeRestrained]: new CombatantTraitDescription({
    name: "Unrestrainable",
    maxLevel: 1,
    isAllocatable: false,
    summary: "Can not be the target of restrait actions such as Ensnare",
    createDescriptionsByLevel: (self) => [],
  }),
  [CombatantTraitType.Parry]: new CombatantTraitDescription({
    name: "Parrying",
    maxLevel: 3,
    isAllocatable: true,
    summary: "Sometimes deflects attacks while weilding a melee weapon in the main hand",
    createDescriptionsByLevel: (self) => {
      const toReturn = ArrayUtils.createFilledWithSequentialNumbers(self.maxLevel, 1).map(
        (level) => `Base chance ${(PARRY_TRAIT_CHANCE_BY_RANK.get(level) || 0) * 100}%`
      );
      return toReturn;
    },
  }),
  [CombatantTraitType.Counterattack]: new CombatantTraitDescription({
    name: "Counterattacks",
    maxLevel: 3,
    isAllocatable: true,
    summary: "Sometimes avoids attacks and strikes back",
    createDescriptionsByLevel: (self) => {
      const toReturn = ArrayUtils.createFilledWithSequentialNumbers(self.maxLevel, 1).map(
        (level) => `Base chance ${(COUNTERATTACK_TRAIT_CHANCE_BY_RANK.get(level) || 0) * 100}%`
      );
      return toReturn;
    },
  }),
  [CombatantTraitType.MeleeLifesteal]: new CombatantTraitDescription({
    name: "Vampirism",
    maxLevel: 3,
    isAllocatable: true,
    summary: "Heals for a portion of melee attack damage dealt",
    createDescriptionsByLevel: (self) => {
      const toReturn = ArrayUtils.createFilledWithSequentialNumbers(self.maxLevel, 1).map(
        (level) =>
          `${MELEE_LIFESTEAL_TRAIT_PERCENTAGE_BY_RANK.get(level) || 0}% of damage returned as HP`
      );
      return toReturn;
    },
  }),
};
