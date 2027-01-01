import {
  DESIGNED_ACCURACY_ALLOCATION_PERCENTAGE,
  DESIGNED_HIT_CHANCE_FOR_AVERAGE_CHARACTER,
  DESIGNED_OFFENSIVE_ALLOCATION_PERCENTAGE,
} from "../tuning-consts.ts";
import { CharacterSurvivabilityAsHitPointsBalanceStep } from "./steps/character-survivability-as-hit-points/index.ts";
import { EQUIPMENT_REQUIREMENT_DERIVATION_BASES } from "./steps/equipment-attribute-requirements/equipment-requirement-derivation-bases.generated.ts";
import { EquipmentAttributeRequirementsBalanceStep } from "./steps/equipment-attribute-requirements/index.ts";
import { MonsterEvasionBalanceStep } from "./steps/monster-evasion/index.ts";

export function balancePipeline() {
  const averageMonsterEvasionByFloor = new MonsterEvasionBalanceStep(
    {
      accuracyAllocationPercentage: DESIGNED_ACCURACY_ALLOCATION_PERCENTAGE,
      hitChance: DESIGNED_HIT_CHANCE_FOR_AVERAGE_CHARACTER,
    },
    10
  ).compute();

  const equipmentAttributeRequirements = new EquipmentAttributeRequirementsBalanceStep(
    {
      offensiveAllocationIntensity: DESIGNED_OFFENSIVE_ALLOCATION_PERCENTAGE,
      averageMonsterEvasionByFloor,
      equipmentRequirementDerivationBases: EQUIPMENT_REQUIREMENT_DERIVATION_BASES,
    },
    10
  ).compute();

  const __PLACEHOLDER = new CharacterSurvivabilityAsHitPointsBalanceStep({
    defensiveAllocationIntensity: 1 - DESIGNED_OFFENSIVE_ALLOCATION_PERCENTAGE,
  }).compute();
}
