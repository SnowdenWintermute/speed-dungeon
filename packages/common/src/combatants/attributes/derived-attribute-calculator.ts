import {
  BASE_CRIT_CHANCE,
  BASE_CRIT_MULTIPLIER,
  MAX_BLOCK_CHANCE,
  MAX_BLOCK_REDUCTION,
} from "../../app-consts.js";
import {
  SHIELD_SIZE_BLOCK_RATE,
  SHIELD_SIZE_DAMAGE_REDUCTION_ON_BLOCK,
} from "../../items/equipment/equipment-properties/shield-properties.js";
import { calculateBalancedAttributeSynergy } from "../../utils/index.js";
import { CombatantProperties } from "../combatant-properties.js";
import {
  COUNTERATTACK_TRAIT_CHANCE_BY_RANK,
  PARRY_TRAIT_CHANCE_BY_RANK,
} from "../combatant-traits/index.js";
import { CombatantTraitType } from "../combatant-traits/trait-types.js";
import { CombatantAttributeRecord } from "./combatant-attribute-record.js";
import { DERIVED_ATTRIBUTE_RATIO_LIST } from "./derived-attribute-ratios.js";
import { CombatAttribute } from "./index.js";

export class DerivedAttributeCalculator {
  constructor(
    private combatantProperties: CombatantProperties,
    private totalsBeforeDerivation: Partial<Record<CombatAttribute, number>>
  ) {}

  private computeSimpleDerivations() {
    const result: CombatantAttributeRecord = {};
    for (const { mainAttribute, derivedAttribute, ratio } of DERIVED_ATTRIBUTE_RATIO_LIST) {
      const totalMainAttributeOption = this.totalsBeforeDerivation[mainAttribute];
      if (!totalMainAttributeOption) {
        continue;
      }

      const existingScore = this.totalsBeforeDerivation[derivedAttribute] || 0;
      const derivedToAdd = Math.floor(totalMainAttributeOption * ratio);
      const newScore = existingScore + derivedToAdd;
      result[derivedAttribute] = newScore;
    }
    return result;
  }

  private computeSynergyDerivedAttribute(options: {
    attribute: CombatAttribute;
    baseValue: number;
    synergyAttributeA: CombatAttribute;
    synergyAttributeB: CombatAttribute;
    synergyDivisor: number;
  }) {
    const { attribute, baseValue, synergyAttributeA, synergyAttributeB, synergyDivisor } = options;
    const flatModifier = this.totalsBeforeDerivation[attribute] || 0;
    const valueA = this.totalsBeforeDerivation[synergyAttributeA] || 0;
    const valueB = this.totalsBeforeDerivation[synergyAttributeB] || 0;
    const synergy = calculateBalancedAttributeSynergy(valueA, valueB);
    return flatModifier + baseValue + synergy / synergyDivisor;
  }

  private computeBlockChance() {
    const shieldProperties = this.combatantProperties.equipment.getEquippedShieldProperties();
    if (shieldProperties === undefined) {
      return 0;
    }

    const basePercentage = SHIELD_SIZE_BLOCK_RATE[shieldProperties.size] * 100;

    const final = this.computeSynergyDerivedAttribute({
      attribute: CombatAttribute.BlockChance,
      baseValue: basePercentage,
      synergyAttributeA: CombatAttribute.Strength,
      synergyAttributeB: CombatAttribute.Technique,
      synergyDivisor: 7,
    });

    return Math.min(MAX_BLOCK_CHANCE * 100, final);
  }

  // you might think it would be cool for a shield's armor class
  // to affect the blocking power, but we found it created a circular
  // dependency in the balance pipeline logic as we currently do it.
  // it may be possible to avoid this but the balance pipeline is a
  // lot of work and very complicated so I just removed that bonus.
  private computeBlockEffectiveness() {
    const shieldProperties = this.combatantProperties.equipment.getEquippedShieldProperties();
    if (shieldProperties === undefined) {
      return 0;
    }

    const baseDamageReduction = SHIELD_SIZE_DAMAGE_REDUCTION_ON_BLOCK[shieldProperties.size] * 100;

    const final = this.computeSynergyDerivedAttribute({
      attribute: CombatAttribute.BlockEffectiveness,
      baseValue: baseDamageReduction,
      synergyAttributeA: CombatAttribute.Fitness,
      synergyAttributeB: CombatAttribute.Technique,
      synergyDivisor: 7,
    });

    return Math.min(MAX_BLOCK_REDUCTION * 100, final);
  }

  private computeParryChance() {
    const parryTraitRank = this.combatantProperties.abilityProperties
      .getTraitProperties()
      .getTraitRank(CombatantTraitType.Parry);

    const baseChance = PARRY_TRAIT_CHANCE_BY_RANK.get(parryTraitRank);
    if (baseChance === undefined) {
      return 0;
    }
    const basePercentage = baseChance * 100;

    const final = this.computeSynergyDerivedAttribute({
      attribute: CombatAttribute.ParryChance,
      baseValue: basePercentage,
      synergyAttributeA: CombatAttribute.Strength,
      synergyAttributeB: CombatAttribute.Technique,
      synergyDivisor: 14,
    });

    return final;
  }

  private computeCounterattackChance() {
    const counterattackTraitRank = this.combatantProperties.abilityProperties
      .getTraitProperties()
      .getTraitRank(CombatantTraitType.Counterattack);

    const baseChance = COUNTERATTACK_TRAIT_CHANCE_BY_RANK.get(counterattackTraitRank);
    if (baseChance === undefined) {
      return 0;
    }
    const basePercentage = baseChance * 100;

    const final = this.computeSynergyDerivedAttribute({
      attribute: CombatAttribute.CounterattackChance,
      baseValue: basePercentage,
      synergyAttributeA: CombatAttribute.Strength,
      synergyAttributeB: CombatAttribute.Fitness,
      synergyDivisor: 14,
    });

    return final;
  }

  private computeEvasion() {
    const final = this.computeSynergyDerivedAttribute({
      attribute: CombatAttribute.Evasion,
      baseValue: 0,
      synergyAttributeA: CombatAttribute.Technique,
      synergyAttributeB: CombatAttribute.Fitness,
      synergyDivisor: 2,
    });

    return final;
  }

  private computeMagicDefense() {
    const final = this.computeSynergyDerivedAttribute({
      attribute: CombatAttribute.MagicDefense,
      baseValue: 0,
      synergyAttributeA: CombatAttribute.Spirit,
      synergyAttributeB: CombatAttribute.Fitness,
      synergyDivisor: 5,
    });

    return final;
  }

  computeDerivedAttributes(): CombatantAttributeRecord {
    const bespokeDerivationScores = {
      [CombatAttribute.BlockChance]: this.computeBlockChance(),
      [CombatAttribute.BlockEffectiveness]: this.computeBlockEffectiveness(),
      [CombatAttribute.ParryChance]: this.computeParryChance(),
      [CombatAttribute.CounterattackChance]: this.computeCounterattackChance(),
      [CombatAttribute.Evasion]: this.computeEvasion(),
      [CombatAttribute.CritChance]: BASE_CRIT_CHANCE,
      [CombatAttribute.CritMultiplier]: BASE_CRIT_MULTIPLIER,
      [CombatAttribute.MagicDefense]: this.computeMagicDefense(),
    };

    const simpleDerivedAttributeScores = this.computeSimpleDerivations();
    const result = { ...bespokeDerivationScores, ...simpleDerivedAttributeScores };
    return result;
  }
}
