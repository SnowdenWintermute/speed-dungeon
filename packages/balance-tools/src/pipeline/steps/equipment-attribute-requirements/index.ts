import {
  ArrayUtils,
  BaseItemAttributeRequirement,
  BasicRandomNumberGenerator,
  CombatantClass,
  CombatAttribute,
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
import { EquipmentAttributeRequirementRunReporter } from "./equipment-attribute-requirement-run-reporter.ts";
import { SimulatedDungeonRun } from "../../../simulated-dungeon-runs/index.ts";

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
  constructor(readonly designTargets: DesignTargets) {}

  compute(): BaseItemAttributeRequirement[] {
    // - create a dungeon encounter simulator in which can see
    //   - attributes available to characters after each encounter
    //   - loot drops after each encounter

    const simulatedDungeonRun = new SimulatedDungeonRun(
      [],
      null,
      this.createSimulatedCharacterProfiles(),
      this.designTargets.offensiveAllocationIntensity,
      new EquipmentAttributeRequirementRunReporter()
    );

    // - run hundreds of simulated dungeon runs and record in each room the predicted average damage
    //   a combatant would deal with their attack against an average monster assuming monster defenses
    //   from the design targets
    // - limit dropped equipment affix ranges by the allocationIntensity modifier
    // - have characters assign attributes that lead to the best predicted average damage
    //
    // - have characters equip best improved equipment
    // - record the attributes after each encounter
    // - record the availability of each weapon type by encounter. for example a "Short Sword" may be available
    //   from floors 2-4. on floor 2 maybe 20% of runs have a Short Sword, and by floor 4 maybe 80% of runs have one.
    //   Accumulate these "availabilities" across all runs on all studies for a more smoothed
    //   representation of the average distribution.
    // - for each weapon type we can derive the attribute requirements from
    //   - which goal their simulated run was chasing (spell damage on target dummy, attack damage on target dummy)
    //   - a percentile of the weapon's availability by encounter. for example, if we declare 0.5 for the Short Sword,
    //     we can base the requirements off the attributes an average combatant had on floor 3 after the "middle" room's
    //     encounter
    //   - the attributes we want to require (declare spirit, technique, strength based on the weapon's flavor)
    //   - we may base requirements off of multiple simulated run types, like a weapon that should require some spirit
    //     but mostly strength could be based off the "most melee attack damage on target dummy" run's 0.8 availability
    //     percentile for its strength requirement, and the "most ice bolt damage on target dummy" run's 0.2 availability
    //     percentile for its spirit requirement
    // - re-run the dungeon simulations with the same goals, this time including the attribute requirements for equipment
    // - goal performance numbers should be mostly the same, or slightly less
    // - armor attributes now be derived based on the same strategy
    throw new Error("Method not implemented.");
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
