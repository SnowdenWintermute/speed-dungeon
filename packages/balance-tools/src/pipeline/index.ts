import { CombatantClass } from "@speed-dungeon/common";
import { PlayerCharacterAvailableAccuracyBalanceStep } from "./steps/player-character-total-available-accuracy.ts";
import { CharacterWeaponSpecialty } from "../analysis-subjects/character-weapon-specialty.ts";
import { MonsterEvasionBalanceStep } from "./steps/monster-evasion.ts";
import {
  DESIGNED_ACC_INVESTMENT_PERCENTAGE,
  DESIGNED_AVERAGE_ATTACK_ACTION_TURNS_TO_KILL_MONSTER,
  DESIGNED_HIT_CHANCE_FOR_AVERAGE_CHARACTER,
  DESIGNED_MONSTER_ARMOR_CLASS_DAMAGE_REDUCTION_PERCENT,
  DESIGNED_OFFENSIVE_ALLOCATION_PERCENTAGE,
} from "../tuning-consts.ts";
import { EquipmentAttributeRequirementsBalanceStep } from "./steps/equipment-attribute-requirements.ts";
import { EQUIPMENT_REQUIREMENT_TARGETS } from "../derivable-facts/equipment-requirements/requirement-targets.generated.ts";
import { MonsterArmorClassBalanceStep } from "./steps/monster-armor-class.ts";
import { MonsterHitPointsBalanceStep } from "./steps/monster-hit-points.ts";

export function balancePipeline() {
  const availableAccuracy = new PlayerCharacterAvailableAccuracyBalanceStep({
    // one with support class and one without to get a measurement in between having and
    // not having a support class
    measuredBuilds: [
      {
        mainClass: CombatantClass.Warrior,
        supportClass: null,
        weaponSpecialty: CharacterWeaponSpecialty.Shields,
      },
      {
        mainClass: CombatantClass.Mage,
        supportClass: CombatantClass.Rogue,
        weaponSpecialty: CharacterWeaponSpecialty.TwoHandedMelee,
      },
    ],
  }).compute();

  // monster avg evasion
  const averageMonsterEvasionByFloor = new MonsterEvasionBalanceStep({
    allocationPercentage: DESIGNED_ACC_INVESTMENT_PERCENTAGE,
    hitChance: DESIGNED_HIT_CHANCE_FOR_AVERAGE_CHARACTER,
  }).compute(availableAccuracy);

  // attribute requirements
  const equipmentAttributeRequirements = new EquipmentAttributeRequirementsBalanceStep({
    offensiveAllocationIntensity: DESIGNED_OFFENSIVE_ALLOCATION_PERCENTAGE,
    equipmentRequirementTargets: EQUIPMENT_REQUIREMENT_TARGETS,
  }).compute(averageMonsterEvasionByFloor);

  // monster armor class
  const monsterArmorClassStepOutput = new MonsterArmorClassBalanceStep({
    averageMonsterPhysicalDamageReductionPercentage:
      DESIGNED_MONSTER_ARMOR_CLASS_DAMAGE_REDUCTION_PERCENT.MED,
  }).compute(equipmentAttributeRequirements);

  // monster hit points
  const averageMonsterHitPointsByFloor = new MonsterHitPointsBalanceStep({
    turnsToKillMonsterWithAttackAction: DESIGNED_AVERAGE_ATTACK_ACTION_TURNS_TO_KILL_MONSTER,
  }).compute({
    averageAttackActionDamageOnTargetDummyByFloor:
      monsterArmorClassStepOutput.averageAttackActionDamageOnTargetDummyByFloor,
  });
}
