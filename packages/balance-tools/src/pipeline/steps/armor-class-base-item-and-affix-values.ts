import {
  ArmorCategory,
  ArrayUtils,
  BaseEquipmentArmorClassRange,
  BodyArmor,
  DEEPEST_FLOOR,
  EQUIPMENT_TEMPLATE_SPECS,
  EquipmentTemplateCatalog,
  EquipmentType,
  FloorNumber,
  HeadGear,
  invariant,
  MAX_AFFIX_TIER,
  NormalizedPercentage,
  NumberRange,
  Shield,
  ShieldSize,
} from "@speed-dungeon/common";
import { BalancingStep } from "../balance-pipeline-step.ts";
import { BalancingStepName } from "../step-names.ts";
import { MonsterAttackDamageByFloor } from "./monster-attack-damage.ts";
import { armorClassFromIncomingDamageAndPercentReduction } from "../../utils/armor-class-from-damage-and-indended-reduction.ts";

// CONSIDERATIONS
// - armor must offer more physical surivivability than hit points because hit points works against magic
//   but is this really true because armor and magic defenese multiply with base hp against their defended
//   damages
// - consider that healing is more effective on armored targets since it restores flat values. Each point of
//   hp is worth more on an armored target
// - because we are basing armor class affix value ranges off hit point affix value ranges, and those ranges
//   are already set before this step, it may turn out that in order to make the AC values equitable they
//   will be much larger than the base item AC values which we are setting based off designed base armor
//   damage reduction. If that is undesirable we could tune values to adjust it:
//     - Increase player HP per level, thereby making HP affixes give a lower percent of a player's total HP pool
//     - Decrease HP affix ranges
//     - Increase base armor set damage reduction values, especially low tier ones like cloth
//

export interface ArmorClassDesignTargets {
  baseArmorSetDamageReductions: {
    [ArmorCategory.Cloth]: NormalizedPercentage;
    [ArmorCategory.Leather]: NormalizedPercentage;
    [ArmorCategory.Mail]: NormalizedPercentage;
    [ArmorCategory.Plate]: NormalizedPercentage;
  };
  shieldSizeDamageReductions: {
    [ShieldSize.Small]: NormalizedPercentage;
    [ShieldSize.Medium]: NormalizedPercentage;
    [ShieldSize.Large]: NormalizedPercentage;
  };
  designedPercentageOfCharactersWearingShields: NormalizedPercentage;
  reductionFromHighestPossibleEquipmentArmorClass: NormalizedPercentage;
  headgearPercentOfFullArmorSetReduction: NormalizedPercentage;
  bodyArmorPercentOfFullArmorSetReduction: NormalizedPercentage;
  designedPercentOfMonsterAttacksAreMagical: NormalizedPercentage;
  averageArmorClassOfLowestLevelHeadgear: number;
}

export interface ArmorClassPipelineStepInput {
  monsterAverageAttackDamageByFloor: MonsterAttackDamageByFloor;
  // calculated by a designed surivivability allocation intensity and before existence of armor class
  playerCharacterAverageHitPointsByFloor: Record<FloorNumber, number>;
  hitPointAffixValueRangesByTier: Record<number, NumberRange>;
}

export interface ArmorClassPipelineStepOutput {
  baseEquipmentArmorClassRanges: BaseEquipmentArmorClassRange[];
  flatArmorClassAffixValueRangesByTier: Record<number, NumberRange>;
  percentArmorClassAffixValueRangesByTier: Record<number, NumberRange>;
  armorClassScalingModifier: number;
}

export class ArmorClassBaseItemAndAffixValuesBalanceStep implements BalancingStep<
  ArmorClassDesignTargets,
  ArmorClassPipelineStepInput,
  ArmorClassPipelineStepOutput
> {
  readonly name = BalancingStepName.ArmorClass;
  constructor(public designTargets: ArmorClassDesignTargets) {
    invariant(
      designTargets.headgearPercentOfFullArmorSetReduction +
        designTargets.bodyArmorPercentOfFullArmorSetReduction ===
        1,
      "headgear and body armor base armor contribution percentages should add up to 1"
    );
  }

  compute(input: ArmorClassPipelineStepInput): ArmorClassPipelineStepOutput {
    const {
      monsterAverageAttackDamageByFloor,
      playerCharacterAverageHitPointsByFloor,
      hitPointAffixValueRangesByTier,
    } = input;

    const armorClassScalingModifier = this.determineArmorClassScalingModifier(
      monsterAverageAttackDamageByFloor
    );
    const baseEquipmentArmorValues = this.computeEquipmentBaseArmorValues(
      monsterAverageAttackDamageByFloor,
      armorClassScalingModifier
    );

    const armorClassToHitPointEquivalence = this.computeArmorClassToHitPointEquivalence(
      playerCharacterAverageHitPointsByFloor,
      monsterAverageAttackDamageByFloor,
      armorClassScalingModifier
    );

    const armorClassFlatAffixValueRanges = this.computeArmorClassFlatAffixValueRanges(
      hitPointAffixValueRangesByTier,
      armorClassToHitPointEquivalence
    );

    const armorClassPercentAffixValueRanges = this.computeArmorClassPercentAffixValueRanges(
      baseEquipmentArmorValues,
      armorClassFlatAffixValueRanges
    );

    throw new Error("not implemented");
  }

  private computeArmorClassFlatAffixValueRanges(
    hitPointAffixValueRangesByTier: Record<number, NumberRange>,
    armorClassToHitPointEquivalence: NormalizedPercentage
  ) {
    const result: Record<number, NumberRange> = {};
    for (const [tier, { min, max }] of Object.entries(hitPointAffixValueRangesByTier)) {
      result[parseInt(tier)] = new NumberRange(
        armorClassToHitPointEquivalence * min,
        armorClassToHitPointEquivalence * max
      ).round(1);
    }

    return result;
  }

  private computeArmorClassPercentAffixValueRanges(
    baseEquipmentArmorValues: {
      headgear: Partial<Record<HeadGear, NumberRange>>;
      bodyArmor: Partial<Record<BodyArmor, NumberRange>>;
      shields: Partial<Record<Shield, NumberRange>>;
    },
    armorClassFlatAffixValueRanges: Record<FloorNumber, NumberRange>
  ) {
    const { reductionFromHighestPossibleEquipmentArmorClass } = this.designTargets;
    const { headgear, bodyArmor, shields } = baseEquipmentArmorValues;

    for (let affixTier = 1; affixTier <= MAX_AFFIX_TIER; affixTier += 1) {
      // - get the highest armor class equipment types that can roll this affix tier
      // - add up their armor class as though each also had the max flat armor class roll
      // - determine what percent increase would result in the reductionFromHighestPossibleEquipmentArmorClass.
      //   this will be the max roll for the tier, and the min can be the previous tier's max + 1. for the first
      //   tier it can be 1/2 the max.
      //
    }
  }

  // assumes not wearing shield. this probably means wearing a shield
  // provides an unknown boost to hp affix effectiveness
  private computeArmorClassToHitPointEquivalence(
    playerCharacterAverageHitPointsByFloor: Record<FloorNumber, number>,
    monsterAverageAttackDamageByFloor: MonsterAttackDamageByFloor,
    armorClassScalingModifier: number
  ) {
    const { baseArmorSetDamageReductions } = this.designTargets;
    const averageBaseReduction = ArrayUtils.average(Object.values(baseArmorSetDamageReductions));

    const damageToHitPointsRatios: number[] = [];
    for (let floor = 1; floor <= DEEPEST_FLOOR; floor += 1) {
      const damage = monsterAverageAttackDamageByFloor[floor];
      const hitPoints = playerCharacterAverageHitPointsByFloor[floor];
      invariant(damage !== undefined && hitPoints !== undefined, "expected values on every floor");
      damageToHitPointsRatios.push(damage / hitPoints);
    }

    const result =
      (armorClassScalingModifier * ArrayUtils.average(damageToHitPointsRatios)) /
      (1 - averageBaseReduction);

    return result;
  }

  private computeEquipmentBaseArmorValues(
    monsterAverageAttackDamageByFloor: Record<FloorNumber, number>,
    armorClassScalingModifier: number
  ) {
    const result: {
      headgear: Partial<Record<HeadGear, NumberRange>>;
      bodyArmor: Partial<Record<BodyArmor, NumberRange>>;
      shields: Partial<Record<Shield, NumberRange>>;
    } = {
      headgear: {},
      bodyArmor: {},
      shields: {},
    };

    for (const {
      baseItem,
      armorCategory,
      armorClassVariability,
      armorClassMultiplierOverride,
      levelRange,
    } of EQUIPMENT_TEMPLATE_SPECS) {
      if (armorCategory === null) {
        continue;
      }
      invariant(
        armorClassVariability !== null,
        "expected armor to have an armor class variability"
      );

      const averageIncomingMonsterDamageVsEquipmentType =
        this.getAverageMonsterAttackDamageInLevelRange(
          levelRange,
          monsterAverageAttackDamageByFloor
        );

      const designedAverageIncomingDamageReductionForArmorCategory =
        this.designTargets.baseArmorSetDamageReductions[armorCategory];

      const armorClassForFullArmorSet = armorClassFromIncomingDamageAndPercentReduction(
        averageIncomingMonsterDamageVsEquipmentType,
        designedAverageIncomingDamageReductionForArmorCategory,
        armorClassScalingModifier
      );

      const armorClassRange = new NumberRange(
        armorClassForFullArmorSet * (1 - armorClassVariability),
        armorClassForFullArmorSet * (1 + armorClassVariability)
      ).mult(armorClassMultiplierOverride ?? 1);

      if (baseItem.equipmentType === EquipmentType.HeadGear) {
        armorClassRange.mult(this.designTargets.headgearPercentOfFullArmorSetReduction).round(1);
        result.headgear[baseItem.baseItemType] = armorClassRange;
      }
      if (baseItem.equipmentType === EquipmentType.BodyArmor) {
        armorClassRange.mult(this.designTargets.bodyArmorPercentOfFullArmorSetReduction).round(1);
        result.bodyArmor[baseItem.baseItemType] = armorClassRange;
      }
    }

    for (const {
      baseItem,
      shieldSize,
      armorClassVariability,
      armorClassMultiplierOverride,
      levelRange,
    } of EQUIPMENT_TEMPLATE_SPECS) {
      if (baseItem.equipmentType !== EquipmentType.Shield) {
        continue;
      }

      invariant(shieldSize !== null);

      invariant(
        armorClassVariability !== null,
        "expected armor to have an armor class variability"
      );

      const averageIncomingMonsterDamageVsEquipmentType =
        this.getAverageMonsterAttackDamageInLevelRange(
          levelRange,
          monsterAverageAttackDamageByFloor
        );

      const designedAverageIncomingDamageReductionForShieldSize =
        this.designTargets.shieldSizeDamageReductions[shieldSize];

      const averageArmorClass = armorClassFromIncomingDamageAndPercentReduction(
        averageIncomingMonsterDamageVsEquipmentType,
        designedAverageIncomingDamageReductionForShieldSize,
        armorClassScalingModifier
      );

      const armorClassRange = new NumberRange(
        averageArmorClass * (1 - armorClassVariability),
        averageArmorClass * (1 + armorClassVariability)
      )
        .mult(armorClassMultiplierOverride ?? 1)
        .round(1);

      result.shields[baseItem.baseItemType] = armorClassRange;
    }

    return result;
  }

  private getAverageMonsterAttackDamageInLevelRange(
    levelRange: NumberRange,
    monsterAverageAttackDamageByFloor: Record<FloorNumber, number>
  ) {
    const averageMonsterDamageOnEachAvailableLevel = [];
    const min = Math.max(levelRange.min, 1);
    const max = Math.max(levelRange.max, 1);

    for (let level = min; level <= max; level += 1) {
      const monsterDamageOnLevel = monsterAverageAttackDamageByFloor[level];
      invariant(monsterDamageOnLevel !== undefined, "expected monster damage on level");
      averageMonsterDamageOnEachAvailableLevel.push(monsterDamageOnLevel);
    }

    return ArrayUtils.average(averageMonsterDamageOnEachAvailableLevel);
  }

  private determineArmorClassScalingModifier(
    monsterAverageAttackDamageByFloor: Record<FloorNumber, number>
  ) {
    const capTemplateSpec = new EquipmentTemplateCatalog(
      EQUIPMENT_TEMPLATE_SPECS,
      [],
      null
    ).requireTemplateSpec({ equipmentType: EquipmentType.HeadGear, baseItemType: HeadGear.Cap });

    invariant(
      capTemplateSpec.armorClassMultiplierOverride === null,
      "we scale ever armor's armor class off of cap, don't override it"
    );

    const capLevelRange = capTemplateSpec.levelRange;

    const averageDamageAgainstCapWearer = this.getAverageMonsterAttackDamageInLevelRange(
      capLevelRange,
      monsterAverageAttackDamageByFloor
    );

    const capArmorClassBeforeModifer =
      armorClassFromIncomingDamageAndPercentReduction(
        averageDamageAgainstCapWearer,
        this.designTargets.baseArmorSetDamageReductions[ArmorCategory.Cloth],
        1
      ) * this.designTargets.headgearPercentOfFullArmorSetReduction;

    const { averageArmorClassOfLowestLevelHeadgear } = this.designTargets;
    const result = averageArmorClassOfLowestLevelHeadgear / capArmorClassBeforeModifer;
    return result;
  }
}
