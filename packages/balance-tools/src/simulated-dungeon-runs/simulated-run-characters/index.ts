import {
  Combatant,
  CombatantClass,
  EntityName,
  EquipmentSlotId,
  EquipmentType,
  NormalizedPercentage,
} from "@speed-dungeon/common";
import { GoalPerformanceChecker } from "../../goal-performance-checkers/index.ts";

export class SimulatedRunCharacterProfile {
  constructor(
    readonly characterName: EntityName,
    readonly goalPerformanceChecker: GoalPerformanceChecker,
    readonly mainClass: CombatantClass,
    readonly supportClassOption: CombatantClass | null,
    readonly allocationIntensity: NormalizedPercentage,
    private preferredEquipmentTypesBySlotId: Record<EquipmentSlotId, EquipmentType[]>,
    private prohibitedEquipmentTypesBySlotId: Record<EquipmentSlotId, EquipmentType[]>
  ) {}

  isWearingPreferredHoldables(combatant: Combatant): boolean {
    throw new Error("not implemented");
  }

  wouldConsiderWearingEquipmentTypeInSlot(equipmentType: EquipmentType, slotId: EquipmentSlotId) {
    return !this.prohibitedEquipmentTypesBySlotId[slotId].includes(equipmentType);
  }
}
