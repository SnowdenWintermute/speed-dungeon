import {
  ArmorCategory,
  EquipmentTemplateSpec,
  EquipmentType,
  invariant,
  NormalizedPercentage,
  ShieldSize,
} from "@speed-dungeon/common";

interface DesignTargets {
  // - declare the average physical damage reduction from the base armor class
  //   provided by a full set (headgear and body armor) of each armor category
  //   versus the average monster attack damage of a monster on the average floor
  //   at which each piece of armor is available.
  designedAveragePhysicalReductionFromBaseArmorClassBeforeShieldsByCategory: Record<
    ArmorCategory,
    NormalizedPercentage
  >;
  headgearPercentOfFullArmorSetReduction: NormalizedPercentage;
  bodyArmorPercentOfFullArmorSetReduction: NormalizedPercentage;
  // - declare the designedAveragePhysicalDamageReductionFromShieldArmorClass for each shield size
  designedAveragePhysicalDamageReductionFromShieldArmorClassBySize: Record<
    ShieldSize,
    NormalizedPercentage
  >;
  designedPercentageOfMonsterAttackDamageIsMagical: NormalizedPercentage;
  //   Apply the designedPercentageOfMonsterAttackDamageIsMagical
  //   to find their reduction percentages against all average monster damage,
  //   accounting for the fact that some percent of attacks won't be reduced by armor class.
  // - we should now know the average physical damage reduction of armor class provided by
  //   each base armor and shield
}

export class EquipmentBaseArmorDamageReductionCalculator {
  constructor(public designTargets: DesignTargets) {
    const { headgearPercentOfFullArmorSetReduction, bodyArmorPercentOfFullArmorSetReduction } =
      designTargets;
    invariant(
      headgearPercentOfFullArmorSetReduction + bodyArmorPercentOfFullArmorSetReduction === 1,
      "headgear and body armor base armor contribution percentages should add up to 1"
    );
  }

  computeAverageDamageReductionFromBaseArmorClass(equipmentTemplateSpec: EquipmentTemplateSpec): {
    physical: NormalizedPercentage;
    total: NormalizedPercentage;
  } {
    const avgPhysicalReduction =
      this.computeAveragePhysicalReductionForEquipment(equipmentTemplateSpec);
    if (avgPhysicalReduction === null) {
      return { physical: 0, total: 0 };
    }

    const avgTotalDamageReduction = this.computeTotalProvidedDamageReduction(avgPhysicalReduction);

    return { physical: avgPhysicalReduction, total: avgTotalDamageReduction };
  }

  private computeAveragePhysicalReductionForEquipment(templateSpec: EquipmentTemplateSpec) {
    const { headgearPercentOfFullArmorSetReduction, bodyArmorPercentOfFullArmorSetReduction } =
      this.designTargets;
    const { equipmentType } = templateSpec.baseItem;
    switch (equipmentType) {
      case EquipmentType.Ring:
      case EquipmentType.Amulet:
      case EquipmentType.OneHandedMeleeWeapon:
      case EquipmentType.TwoHandedMeleeWeapon:
      case EquipmentType.TwoHandedRangedWeapon: {
        return null;
      }
      case EquipmentType.BodyArmor: {
        return this.computeBaseArmorItemAveragePhysicalReduction(
          templateSpec,
          bodyArmorPercentOfFullArmorSetReduction
        );
      }
      case EquipmentType.HeadGear: {
        return this.computeBaseArmorItemAveragePhysicalReduction(
          templateSpec,
          headgearPercentOfFullArmorSetReduction
        );
      }
      case EquipmentType.Shield: {
        return this.computeShieldAveragePhysicalReduction(templateSpec);
      }
    }
  }

  private computeBaseArmorItemAveragePhysicalReduction(
    templateSpec: EquipmentTemplateSpec,
    shareOfFullSet: NormalizedPercentage
  ) {
    const { designedAveragePhysicalReductionFromBaseArmorClassBeforeShieldsByCategory } =
      this.designTargets;
    const { armorCategory } = templateSpec;

    invariant(armorCategory !== null, "all armor should have an assigned category");
    const categoryFullSetReduction =
      designedAveragePhysicalReductionFromBaseArmorClassBeforeShieldsByCategory[armorCategory];
    const beforeModifier = categoryFullSetReduction * shareOfFullSet;
    // some items are set by hand to have special non-standard armor class
    // like ribbon and hairpin
    return beforeModifier * (templateSpec.armorClassMultiplierOverride ?? 1);
  }

  private computeShieldAveragePhysicalReduction(templateSpec: EquipmentTemplateSpec) {
    const { designedAveragePhysicalDamageReductionFromShieldArmorClassBySize } = this.designTargets;
    const { shieldSize } = templateSpec;
    invariant(shieldSize !== null, "all sheilds should have an assigned size");
    const reduction = designedAveragePhysicalDamageReductionFromShieldArmorClassBySize[shieldSize];
    return reduction * (templateSpec.armorClassMultiplierOverride ?? 1);
  }

  private computeTotalProvidedDamageReduction(reductionVsPhysical: NormalizedPercentage) {
    const { designedPercentageOfMonsterAttackDamageIsMagical } = this.designTargets;
    const percentIncomingDamageIsPhysical = 1 - designedPercentageOfMonsterAttackDamageIsMagical;
    return reductionVsPhysical * percentIncomingDamageIsPhysical;
  }
}
