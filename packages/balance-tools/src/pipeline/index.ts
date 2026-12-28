import { DESIGNED_OFFENSIVE_ALLOCATION_PERCENTAGE } from "../tuning-consts.ts";
import { EquipmentAttributeRequirementsBalanceStep } from "./steps/equipment-attribute-requirements/index.ts";

export function balancePipeline() {
  // equipment attribute requirements
  const equipmentAttributeRequirements = new EquipmentAttributeRequirementsBalanceStep({
    offensiveAllocationIntensity: DESIGNED_OFFENSIVE_ALLOCATION_PERCENTAGE,
    equipmentRequirementDerivationBases: [],
  }).compute();
}
