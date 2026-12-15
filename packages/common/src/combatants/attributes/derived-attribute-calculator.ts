import { CombatantProperties } from "../combatant-properties.js";
import { CombatantAttributeRecord } from "./combatant-attribute-record.js";
import { DERIVED_ATTRIBUTE_RATIO_LIST } from "./derived-attribute-ratios.js";
import { CombatAttribute } from "./index.js";

export class DerivedAttributeCalculator {
  private inherentAttributes: Record<CombatAttribute, number>;
  constructor(
    combatantProperties: CombatantProperties,
    private totalsBeforeDerivation: Partial<Record<CombatAttribute, number>>
  ) {
    this.inherentAttributes = combatantProperties.attributeProperties.getInherentAttributes();
  }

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

  private computeSpellPower() {
    const totalSpiritOption = this.totalsBeforeDerivation[CombatAttribute.Spirit];
    const spirit = totalSpiritOption || 0;
    return spirit + this.inherentAttributes[CombatAttribute.SpellPower];
  }

  computeDerivedAttributes(): CombatantAttributeRecord {
    const bespokeDerivationScores = {
      [CombatAttribute.SpellPower]: this.computeSpellPower(),
    };

    const simpleDerivedAttributeScores = this.computeSimpleDerivations();
    const result = { ...bespokeDerivationScores, ...simpleDerivedAttributeScores };
    return result;
  }
}
