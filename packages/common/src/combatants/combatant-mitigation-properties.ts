import { instanceToPlain, plainToInstance } from "class-transformer";
import { CombatantSubsystem } from "./combatant-subsystem.js";
import { MagicalElement } from "../combat/magical-elements.js";
import { KineticDamageType } from "../combat/kinetic-damage-types.js";
import { CombatantTraitType } from "./combatant-traits/trait-types.js";
import { Serializable, SerializedOf } from "../serialization/index.js";
import { CombatAttribute } from "./attributes/index.js";
import { NormalizedPercentage } from "../aliases.js";

export class MitigationProperties extends CombatantSubsystem implements Serializable {
  toSerialized() {
    const result = instanceToPlain(this);
    return result;
  }

  static fromSerialized(serialized: SerializedOf<MitigationProperties>) {
    const result = plainToInstance(MitigationProperties, serialized);
    return result;
  }

  private isPassive() {
    return this.getCombatantProperties()
      .abilityProperties.getTraitProperties()
      .hasTraitType(CombatantTraitType.Passive);
  }

  canParry(): boolean {
    if (this.isPassive()) {
      return false;
    }

    const combatantProperties = this.getCombatantProperties();

    const hasParryTrait = combatantProperties.abilityProperties
      .getTraitProperties()
      .hasTraitType(CombatantTraitType.Parry);

    if (!hasParryTrait) {
      return false;
    }

    return combatantProperties.equipment.hotswapSlotsManager.activeSlotContainsUsableParryWeapon();
  }

  canCounterattack(): boolean {
    if (this.isPassive()) {
      return false;
    }
    return true;
  }

  canBlock(): boolean {
    if (this.isPassive()) {
      return false;
    }

    const combatantProperties = this.getCombatantProperties();
    return combatantProperties.equipment.hotswapSlotsManager.activeSlotContainsUseableShield();
  }

  getBlockChance(): NormalizedPercentage {
    if (!this.canBlock()) {
      return 0;
    }
    const chanceAsPercentage = this.getCombatantProperties().attributeProperties.getAttributeValue(
      CombatAttribute.BlockChance
    );
    return chanceAsPercentage / 100;
  }

  getBlockReduction(): NormalizedPercentage {
    const asPercentage = this.getCombatantProperties().attributeProperties.getAttributeValue(
      CombatAttribute.BlockEffectiveness
    );
    return asPercentage / 100;
  }

  getShieldBlockProperties() {
    const blockChance = this.getBlockChance();
    const blockReduction = this.getBlockReduction();
    if (!blockChance || !blockReduction) {
      return undefined;
    }
    return { blockChance, blockReduction };
  }

  getParryChance() {
    if (!this.canParry()) {
      return 0;
    }

    const asPercentage = this.getCombatantProperties().attributeProperties.getAttributeValue(
      CombatAttribute.ParryChance
    );

    return asPercentage / 100;
  }

  getCounterattackChance() {
    const combatantProperties = this.getCombatantProperties();
    if (combatantProperties.isDead() || !this.canCounterattack()) {
      return 0;
    }
    const asPercentage = this.getCombatantProperties().attributeProperties.getAttributeValue(
      CombatAttribute.CounterattackChance
    );

    return asPercentage / 100;
  }

  getElementalAffinities(): Partial<Record<MagicalElement, number>> {
    const { abilityProperties } = this.getCombatantProperties();
    return abilityProperties.getTraitProperties().inherentElementalAffinities;
  }

  getKineticImpactTypeAffinities(): Partial<Record<KineticDamageType, number>> {
    const { abilityProperties } = this.getCombatantProperties();
    return abilityProperties.getTraitProperties().inherentKineticDamageTypeAffinities;
  }

  getPhysicalCritEvasion(): NormalizedPercentage {
    const modifierAsPercentage =
      this.getCombatantProperties().attributeProperties.getAttributeValue(
        CombatAttribute.PhysicalCritEvasion
      );

    return modifierAsPercentage / 100;
  }

  getPhysicalCritDamageModifier(): NormalizedPercentage {
    const modifierAsPercentage =
      this.getCombatantProperties().attributeProperties.getAttributeValue(
        CombatAttribute.PhysicalCritDefense
      );

    return Math.max(-1, (modifierAsPercentage / 100) * -1);
  }

  getMagicalDamageModifier(): NormalizedPercentage {
    const modifierAsPercentage =
      this.getCombatantProperties().attributeProperties.getAttributeValue(
        CombatAttribute.MagicDefense
      );

    return Math.max(-1, (modifierAsPercentage / 100) * -1);
  }

  getMagicalHealingModifier(): NormalizedPercentage {
    const modifierAsPercentage =
      this.getCombatantProperties().attributeProperties.getAttributeValue(
        CombatAttribute.PercentMagicalHealingReceivedModifier
      );
    return modifierAsPercentage / 100;
  }
}
