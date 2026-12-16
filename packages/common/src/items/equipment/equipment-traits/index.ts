export enum EquipmentTraitType {
  ArmorClassPercentage,
  DamagePercentage,
  FlatDamageAdditive,
  FlatDurabilityAdditive,
}

export interface ArmorClassPercentageTrait {
  equipmentTraitType: EquipmentTraitType.ArmorClassPercentage;
  value: number;
}

export interface DamagePercentageTrait {
  equipmentTraitType: EquipmentTraitType.DamagePercentage;
  value: number;
}

export interface FlatDamageAdditiveTrait {
  equipmentTraitType: EquipmentTraitType.FlatDamageAdditive;
  value: number;
}

export interface FlatDurabilityAdditiveTrait {
  equipmentTraitType: EquipmentTraitType.FlatDurabilityAdditive;
  value: number;
}

export type EquipmentTrait =
  | ArmorClassPercentageTrait
  | DamagePercentageTrait
  | FlatDamageAdditiveTrait
  | FlatDurabilityAdditiveTrait;
