import {
  AffixGenerator,
  AffixType,
  CombatantClass,
  MAX_AFFIX_TIER,
  NumberRange,
  RandomNumberGenerationPolicyFactory,
} from "@speed-dungeon/common";
import { PlayerCharacterAvailableAccuracyBalanceStep } from "./steps/player-character-total-available-accuracy.ts";
import { CharacterWeaponSpecialty } from "../analysis-subjects/character-weapon-specialty.ts";
import { MonsterEvasionBalanceStep } from "./steps/monster-evasion.ts";
import {
  ARMOR_CLASS_PHYSICAL_DAMAGE_REDUCTION_DESIGN_TARGETS,
  DESIGNED_ACC_INVESTMENT_PERCENTAGE,
  DESIGNED_AVERAGE_ATTACK_ACTION_TURNS_MONSTER_TO_KILL_PLAYER_CHARACTER,
  DESIGNED_AVERAGE_PLAYER_CHARACTER_DAMAGE_REDUCTION_FROM_WORN_ARMOR_BEFORE_AFFIXES,
  DESIGNED_HIT_CHANCE_FOR_AVERAGE_CHARACTER,
  DESIGNED_MONSTER_HIT_CHANCE_ON_TARGETS,
  DESIGNED_OFFENSIVE_ALLOCATION_PERCENTAGE,
} from "../tuning-consts.ts";
import { EquipmentAttributeRequirementsBalanceStep } from "./steps/equipment-attribute-requirements.ts";
import { EQUIPMENT_REQUIREMENT_TARGETS } from "../derivable-facts/equipment-requirements/requirement-targets.generated.ts";
import { PlayerCharacterPerformanceAfterEquipmentRequirementsBalanceStep } from "./steps/player-character-performance-after-requirements.ts";
import { MonsterAttackDamageBalanceStep } from "./steps/monster-attack-damage.ts";
import { ArmorClassBaseItemAndAffixValuesBalanceStep } from "./steps/armor-class-base-item-and-affix-values.ts";

export function balancePipeline() {
  // equipment attribute requirements
  const equipmentAttributeRequirements = new EquipmentAttributeRequirementsBalanceStep({
    offensiveAllocationIntensity: DESIGNED_OFFENSIVE_ALLOCATION_PERCENTAGE,
    equipmentRequirementTargets: EQUIPMENT_REQUIREMENT_TARGETS,
  }).compute();

  // player character performance after requirements
  const {
    playerCharacterAverageAttackDamageByFloor,
    playerCharacterAverageHitPointsByFloor,
    playerCharacterAverageEvasionByFloorBeforeEquipment,
  } = new PlayerCharacterPerformanceAfterEquipmentRequirementsBalanceStep().compute(
    equipmentAttributeRequirements
  );

  // monster attack damage
  const monsterAverageAttackDamageByFloor = new MonsterAttackDamageBalanceStep({
    designedAverageMonsterHitChance: DESIGNED_MONSTER_HIT_CHANCE_ON_TARGETS.AVERAGE,
    designedAveragePhysicalDamageReductionFromCharacterBaseArmor:
      DESIGNED_AVERAGE_PLAYER_CHARACTER_DAMAGE_REDUCTION_FROM_WORN_ARMOR_BEFORE_AFFIXES,
    designedTurnsForMonsterToKillPlayerCharacterWithAttackAction:
      DESIGNED_AVERAGE_ATTACK_ACTION_TURNS_MONSTER_TO_KILL_PLAYER_CHARACTER,
  }).compute({
    playerCharacterAverageHitPointsByFloor,
    playerCharacterAverageEvasionByFloorBeforeEquipment,
  });

  const hitPointAffixValueRangesByTier = (() => {
    const result: Record<number, NumberRange> = {};
    const affixGenerator = new AffixGenerator(
      RandomNumberGenerationPolicyFactory.allFixedPolicy(1)
    );
    for (let affixTier = 1; affixTier <= MAX_AFFIX_TIER; affixTier += 1) {
      result[affixTier] = affixGenerator.getAffixValueRange(AffixType.Hp, affixTier, 1);
    }
    return result;
  })();

  const armorClassPipelineStepOutput = new ArmorClassBaseItemAndAffixValuesBalanceStep(
    ARMOR_CLASS_PHYSICAL_DAMAGE_REDUCTION_DESIGN_TARGETS
  ).compute({
    monsterAverageAttackDamageByFloor,
    playerCharacterAverageHitPointsByFloor,
    hitPointAffixValueRangesByTier,
  });
}
