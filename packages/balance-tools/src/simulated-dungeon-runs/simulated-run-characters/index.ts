import {
  AttributePointAssignableAttributes,
  Combatant,
  CombatantClass,
  EntityName,
  EquipmentSlotId,
  EquipmentType,
} from "@speed-dungeon/common";
import { GoalPerformanceChecker } from "../../goal-performance-checkers/index.ts";

export class SimulatedRunCharacterProfile {
  constructor(
    readonly characterName: EntityName,
    readonly mainClass: CombatantClass,
    readonly supportClassOption: CombatantClass | null,
    readonly goalPerformanceChecker: GoalPerformanceChecker,
    readonly allocatableAttributes: AttributePointAssignableAttributes[],
    readonly preferredEquipmentTypesBySlotId: Map<EquipmentSlotId, Set<EquipmentType>> | null,
    readonly prohibitedEquipmentTypesBySlotId: Map<EquipmentSlotId, Set<EquipmentType>> | null
  ) {}

  isWearingPreferredHoldables(combatant: Combatant) {
    if (this.preferredEquipmentTypesBySlotId === null) {
      return true;
    }

    for (const [slotId, preferredTypes] of this.preferredEquipmentTypesBySlotId) {
      const equipmentInSlot = combatant
        .getCombatantProperties()
        .equipment.getEquipmentInSlot(slotId);

      if (equipmentInSlot === null) {
        return false;
      }

      const equippedItemIsOfDesiredType = preferredTypes.has(
        equipmentInSlot.equipmentBaseItemProperties.equipmentType
      );

      if (!equippedItemIsOfDesiredType) {
        return false;
      }
    }

    return true;
  }

  wouldConsiderWearingEquipmentTypeInSlot(equipmentType: EquipmentType, slotId: EquipmentSlotId) {
    if (this.prohibitedEquipmentTypesBySlotId === null) {
      return true;
    }

    const prohibitedTypesInSlot = this.prohibitedEquipmentTypesBySlotId.get(slotId);
    if (prohibitedTypesInSlot === undefined) {
      return true;
    }
    return !prohibitedTypesInSlot.has(equipmentType);
  }
}
