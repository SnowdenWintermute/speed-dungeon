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
    readonly goalPerformanceChecker: GoalPerformanceChecker,
    readonly mainClass: CombatantClass,
    readonly supportClassOption: CombatantClass | null,
    readonly allocatableAttributes: AttributePointAssignableAttributes[],
    readonly preferredEquipmentTypesBySlotId: Map<EquipmentSlotId, Set<EquipmentType>>,
    readonly prohibitedEquipmentTypesBySlotId: Map<EquipmentSlotId, Set<EquipmentType>>
  ) {}

  isWearingPreferredHoldables(combatant: Combatant) {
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
    const prohibitedTypesInSlot = this.prohibitedEquipmentTypesBySlotId.get(slotId);
    if (prohibitedTypesInSlot === undefined) {
      return true;
    }
    return !prohibitedTypesInSlot.has(equipmentType);
  }
}
