import {
  ArrayUtils,
  BaseItemAttributeRequirement,
  BasicRandomNumberGenerator,
  COMBAT_ATTRIBUTE_STRINGS,
  CombatantClass,
  CombatAttribute,
  Equipment,
  EquipmentBaseItem,
  FloorNumber,
  invariant,
  NormalizedPercentage,
  throwIfError,
} from "@speed-dungeon/common";
import { BalancingStep } from "../../balance-pipeline-step.ts";
import { EquipmentRequirementDerivationBasis } from "./equipment-attribute-requirement-basis.ts";
import { AverageMonsterEvasionByFloor } from "../monster-evasion/index.ts";
import { SimulatedDungeonRunCharacterProfileBuilder } from "../../../simulated-dungeon-runs/simulated-run-characters/simulated-dungeon-run-character-profile-builder.ts";
import { GoalPerformanceChecker } from "../../../goal-performance-checkers/index.ts";
import { ActionEstimatedDamageCalculator } from "./action-estimated-damage-calculator.ts";
import {
  EquipmentAttributeRequirementRunReporter,
  EquipmentAttributeRequirementsRunReport,
} from "./equipment-attribute-requirement-run-reporter.ts";
import { SimulatedDungeonRun } from "../../../simulated-dungeon-runs/index.ts";
import { EquipmentAvailabilityCalculator } from "./equipment-availability-calculator.ts";
import { AverageCombatantAttributesInRoomCalculator } from "./average-combatant-attributes-in-room-calculator.ts";

interface DesignTargets {
  offensiveAllocationIntensity: NormalizedPercentage;
  averageMonsterEvasionByFloor: Map<FloorNumber, number>;
  equipmentRequirementDerivationBases: EquipmentRequirementDerivationBasis[];
}

export class EquipmentAttributeRequirementsBalanceStep implements BalancingStep<
  DesignTargets,
  AverageMonsterEvasionByFloor,
  BaseItemAttributeRequirement[]
> {
  constructor(
    readonly designTargets: DesignTargets,
    private runCount: number = 100
  ) {}

  compute(): BaseItemAttributeRequirement[] {
    const reports: EquipmentAttributeRequirementsRunReport[] = [];
    for (let runIndex = 0; runIndex < this.runCount; runIndex += 1) {
      const report = new SimulatedDungeonRun(
        [],
        null,
        this.createSimulatedCharacterProfiles(),
        this.designTargets.offensiveAllocationIntensity,
        new EquipmentAttributeRequirementRunReporter()
      ).simulateRun();
      reports.push(report);
    }

    const equipmentAvailabilityCalculator = new EquipmentAvailabilityCalculator(reports);
    const averageCombatantAttributesInRoomCalculator =
      new AverageCombatantAttributesInRoomCalculator(reports);

    const requirements: BaseItemAttributeRequirement[] = [];

    const missedEquipmentNameStrings: string[] = [];

    for (const basis of this.designTargets.equipmentRequirementDerivationBases) {
      const { baseItem, availabilityPercentile, mainClass, attribute } = basis;
      const roomsAroundPercentile = equipmentAvailabilityCalculator.getRoomsAroundPercentile(
        baseItem,
        availabilityPercentile
      );
      if (roomsAroundPercentile === null) {
        missedEquipmentNameStrings.push(Equipment.getBaseItemStringName(baseItem));
        continue;
      }

      const { before, after, weightOfAfter } = roomsAroundPercentile;

      const attributesOptionBefore =
        averageCombatantAttributesInRoomCalculator.getAverageCombatantAttributeInRoom(
          mainClass,
          before
        );
      const attributesOptionAfter =
        averageCombatantAttributesInRoomCalculator.getAverageCombatantAttributeInRoom(
          mainClass,
          after
        );

      if (attributesOptionBefore === null || attributesOptionAfter === null) {
        continue;
      }

      // get the attributes between the two recorded rooms based on the given
      // percentile's weight for each room
      const valueBefore = attributesOptionBefore[attribute] ?? 0;
      const valueAfter = attributesOptionAfter[attribute] ?? 0;
      const value = Math.round(valueBefore + (valueAfter - valueBefore) * weightOfAfter);

      requirements.push({ baseItem, attribute, value });
    }

    this.printResults(missedEquipmentNameStrings, requirements);

    return requirements;
  }

  private printResults(
    missedEquipmentNameStrings: string[],
    requirements: BaseItemAttributeRequirement[]
  ) {
    console.log(
      JSON.stringify(
        requirements.map(
          (value) =>
            `${Equipment.getBaseItemStringName(value.baseItem)} - ${COMBAT_ATTRIBUTE_STRINGS[value.attribute]}: ${value.value}`
        ),
        null,
        2
      )
    );

    if (missedEquipmentNameStrings.length === 0) {
      console.log("All equipment types were seen by at least one run");
    } else {
      console.log(
        "These equipment types were never seen to drop by any simulated dungeon run:",
        missedEquipmentNameStrings
      );
    }
  }

  private createSimulatedCharacterProfiles() {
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
    ).map((value) => {
      if (value.mainClass === CombatantClass.Mage) {
        return value.build(this.goalPerformanceCheckerHybridSpell, [
          CombatAttribute.Spirit,
          CombatAttribute.Technique,
        ]);
      } else {
        return value.build(this.goalPerformanceCheckerMelee, [
          CombatAttribute.Strength,
          CombatAttribute.Technique,
        ]);
      }
    });

    return partyProfiles;
  }

  private requireMonsterEvasionOnFloor(floorNumber: FloorNumber) {
    const result = this.designTargets.averageMonsterEvasionByFloor.get(floorNumber);
    invariant(result !== undefined);
    return result;
  }

  private goalPerformanceCheckerMelee = new GoalPerformanceChecker((combatant, profile, floor) => {
    const predictedDamage = new ActionEstimatedDamageCalculator({
      evasion: this.requireMonsterEvasionOnFloor(floor),
      physicalDamageReduction: 0,
    }).predictAttack(combatant);

    return {
      score: predictedDamage,
      isWearingPreferredEquipment: profile.isWearingPreferredHoldables(combatant),
    };
  });

  private goalPerformanceCheckerHybridSpell = new GoalPerformanceChecker(
    (combatant, profile, floor) => {
      const predictedDamage = new ActionEstimatedDamageCalculator({
        evasion: this.requireMonsterEvasionOnFloor(floor),
        physicalDamageReduction: 0,
      }).predictIceBolt(combatant);

      return {
        score: predictedDamage,
        isWearingPreferredEquipment: profile.isWearingPreferredHoldables(combatant),
      };
    }
  );
}
