import {
  ArrayUtils,
  Combatant,
  CombatantClass,
  COMPATIBLE_ITEMS_BY_SLOT_TYPE,
  EquipmentSlotId,
  EquipmentType,
  HOLDABLE_EQUIPMENT_TYPES,
  HOLDABLE_SLOT_IDS,
  SLOT_TYPE_BY_SLOT_ID,
  EntityName,
} from "@speed-dungeon/common";
import { CharacterWeaponSpecialty } from "./character-weapon-specialty.ts";
import { AnalysisGoal } from "../goal-performance-checkers/analysis-goal.ts";

export class AnalysisCharacterSpecification {
  public characterName: EntityName;
  constructor(
    public readonly name: string,
    public readonly characterBuildSpec: CharacterBuildSpecification,
    public readonly goal: AnalysisGoal
  ) {
    this.characterName = name as EntityName;
  }

  combatantIsWearingDesiredEquipmentType(combatant: Combatant) {
    const { equipment } = combatant.getCombatantProperties();
    const mainHandType = equipment.getEquipmentInSlot(EquipmentSlotId.MainHand)
      ?.equipmentBaseItemProperties.equipmentType;
    const offHandType = equipment.getEquipmentInSlot(EquipmentSlotId.OffHand)
      ?.equipmentBaseItemProperties.equipmentType;

    switch (this.characterBuildSpec.weaponSpecialty) {
      case CharacterWeaponSpecialty.TwoHandedMelee:
        return mainHandType === EquipmentType.TwoHandedMeleeWeapon;
      case CharacterWeaponSpecialty.TwoHandedRanged:
        return mainHandType === EquipmentType.TwoHandedRangedWeapon;
      case CharacterWeaponSpecialty.DualWield:
        return (
          (mainHandType === EquipmentType.OneHandedMeleeWeapon || mainHandType === undefined) &&
          (offHandType === EquipmentType.OneHandedMeleeWeapon || offHandType === undefined)
        );
      case CharacterWeaponSpecialty.Shields:
        return offHandType === EquipmentType.Shield;
    }
  }

  /** the holdable types this build competes for, so availability can be reported per build */
  static getUsedHoldableTypes(weaponSpecialty: CharacterWeaponSpecialty) {
    return HOLDABLE_EQUIPMENT_TYPES.filter((equipmentType) =>
      HOLDABLE_SLOT_IDS.some((slotId) =>
        AnalysisCharacterSpecification.wouldConsiderEquipmentTypeInSlot(
          weaponSpecialty,
          equipmentType,
          slotId
        )
      )
    );
  }

  combatantWouldConsiderEquipmentTypeInSlot(equipmentType: EquipmentType, slotId: EquipmentSlotId) {
    return AnalysisCharacterSpecification.wouldConsiderEquipmentTypeInSlot(
      this.characterBuildSpec.weaponSpecialty,
      equipmentType,
      slotId
    );
  }

  static wouldConsiderEquipmentTypeInSlot(
    weaponSpecialty: CharacterWeaponSpecialty,
    equipmentType: EquipmentType,
    slotId: EquipmentSlotId
  ) {
    const compatibleEquipmentTypesInSlot =
      AnalysisCharacterSpecification.equipmentSpecialtyCompatibleEquipmentTypesForSlot(
        weaponSpecialty,
        slotId
      );

    return compatibleEquipmentTypesInSlot.includes(equipmentType);
  }

  static equipmentSpecialtyCompatibleEquipmentTypesForSlot(
    specialty: CharacterWeaponSpecialty,
    slotId: EquipmentSlotId
  ) {
    const slotType = SLOT_TYPE_BY_SLOT_ID[slotId];
    const compatible = [...COMPATIBLE_ITEMS_BY_SLOT_TYPE[slotType]];
    switch (specialty) {
      case CharacterWeaponSpecialty.TwoHandedMelee:
      case CharacterWeaponSpecialty.TwoHandedRanged: {
        if (slotId === EquipmentSlotId.OffHand) {
          compatible.length = 0;
        }
        break;
      }
      case CharacterWeaponSpecialty.DualWield: {
        ArrayUtils.removeElement(compatible, EquipmentType.TwoHandedMeleeWeapon);
        ArrayUtils.removeElement(compatible, EquipmentType.TwoHandedRangedWeapon);
        ArrayUtils.removeElement(compatible, EquipmentType.Shield);
        break;
      }
      case CharacterWeaponSpecialty.Shields: {
        ArrayUtils.removeElement(compatible, EquipmentType.TwoHandedMeleeWeapon);
        ArrayUtils.removeElement(compatible, EquipmentType.TwoHandedRangedWeapon);
        if (slotId === EquipmentSlotId.OffHand) {
          ArrayUtils.removeElement(compatible, EquipmentType.OneHandedMeleeWeapon);
        }
        break;
      }
    }

    return compatible;
  }
}

export interface CharacterBuildSpecification {
  weaponSpecialty: CharacterWeaponSpecialty;
  mainClass: CombatantClass;
  supportClass: CombatantClass | null;
}
