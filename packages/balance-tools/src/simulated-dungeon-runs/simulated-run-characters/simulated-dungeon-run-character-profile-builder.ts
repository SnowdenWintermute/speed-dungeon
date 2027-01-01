import {
  ArrayUtils,
  AttributePointAssignableAttributes,
  BasicRandomNumberGenerator,
  CombatantClass,
  EntityName,
  EquipmentSlotId,
  EquipmentType,
  iterateNumericEnum,
  throwIfError,
} from "@speed-dungeon/common";
import { SimulatedRunCharacterProfile } from "./index.ts";
import { GoalPerformanceChecker } from "../../goal-performance-checkers/index.ts";

export class SimulatedDungeonRunCharacterProfileBuilder {
  private name = "test character";
  private _mainClass = CombatantClass.Warrior;
  get mainClass() {
    return this._mainClass;
  }
  private supportClassOption: null | CombatantClass = null;
  private preferredHoldables: null | Map<EquipmentSlotId, Set<EquipmentType>> = null;

  private randomNumberGenerator = new BasicRandomNumberGenerator();

  private randomSupportClassOption(mainClass: CombatantClass) {
    const hasSupportClass = Math.random() > 0.5;
    if (!hasSupportClass) {
      return null;
    }

    const validSupportClasses = iterateNumericEnum(CombatantClass).filter(
      (value) => value !== mainClass
    );

    const maybeError = ArrayUtils.chooseRandom(validSupportClasses, this.randomNumberGenerator);
    if (maybeError instanceof Error) {
      return null;
    }
    return maybeError;
  }

  warrior() {
    this._mainClass = CombatantClass.Warrior;
    return this;
  }

  rogue() {
    this._mainClass = CombatantClass.Rogue;
    return this;
  }

  mage() {
    this._mainClass = CombatantClass.Mage;
    return this;
  }

  twoHandMelee() {
    this.preferredHoldables = new Map().set(
      EquipmentSlotId.MainHand,
      new Set([EquipmentType.TwoHandedMeleeWeapon])
    );
    return this;
  }

  twoHandRanged() {
    this.preferredHoldables = new Map().set(
      EquipmentSlotId.MainHand,
      new Set([EquipmentType.TwoHandedRangedWeapon])
    );
    return this;
  }

  shield() {
    const preferred = new Map().set(
      EquipmentSlotId.MainHand,
      new Set([EquipmentType.OneHandedMeleeWeapon])
    );
    preferred.set(EquipmentSlotId.OffHand, new Set([EquipmentType.Shield]));
    this.preferredHoldables = preferred;
    return this;
  }

  dualWield() {
    const preferred = new Map().set(
      EquipmentSlotId.MainHand,
      new Set([EquipmentType.OneHandedMeleeWeapon])
    );
    preferred.set(EquipmentSlotId.OffHand, new Set([EquipmentType.OneHandedMeleeWeapon]));
    this.preferredHoldables = preferred;
    return this;
  }

  randomSupportClass() {
    this.supportClassOption = this.randomSupportClassOption(this.mainClass);
    return this;
  }

  build(
    goalPerformanceChecker: GoalPerformanceChecker,
    allocatableAttributes: AttributePointAssignableAttributes[]
  ) {
    return new SimulatedRunCharacterProfile(
      this.name as EntityName,
      this.mainClass,
      this.supportClassOption,
      goalPerformanceChecker,
      allocatableAttributes,
      this.preferredHoldables
    );
  }

  static randomizedStandardParty() {
    const partyCompositions = [
      [
        new SimulatedDungeonRunCharacterProfileBuilder()
          .warrior()
          .randomSupportClass()
          .twoHandMelee(),
        new SimulatedDungeonRunCharacterProfileBuilder()
          .rogue()
          .randomSupportClass()
          .twoHandRanged(),
        new SimulatedDungeonRunCharacterProfileBuilder().mage().randomSupportClass().shield(),
      ],
      [
        new SimulatedDungeonRunCharacterProfileBuilder().warrior().randomSupportClass().shield(),
        new SimulatedDungeonRunCharacterProfileBuilder()
          .rogue()
          .randomSupportClass()
          .twoHandRanged(),
        new SimulatedDungeonRunCharacterProfileBuilder().mage().randomSupportClass(),
      ],
    ];

    const partyProfiles = throwIfError(
      ArrayUtils.chooseRandom(partyCompositions, new BasicRandomNumberGenerator())
    );

    return partyProfiles;
  }
}
