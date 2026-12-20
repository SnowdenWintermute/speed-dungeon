import {
  BaseEquipmentArmorClassRange,
  BaseItemAttributeRequirement,
  TargetDummyOptions,
} from "@speed-dungeon/common";

export interface AnalysisRunOptions {
  /** empty while deriving them. the workbook's manual overrides apply either way */
  equipmentAttributeRequirements: BaseItemAttributeRequirement[];
  armorClassBaseEquipmentValueRanges: BaseEquipmentArmorClassRange[] | null;
  targetDummyOptions: TargetDummyOptions;
}
