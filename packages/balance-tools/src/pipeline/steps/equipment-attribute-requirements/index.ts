import {
  BaseItemAttributeRequirement,
  FloorNumber,
  NormalizedPercentage,
} from "@speed-dungeon/common";
import { BalancingStep } from "../../balance-pipeline-step.ts";
import { BalancingStepName } from "../../step-names.ts";
import { AverageMonsterEvasionByFloor } from "../monster-evasion.ts";
import { EquipmentRequirementDerivationBasis } from "./equipment-attribute-requirement-basis.ts";
import { SimulatedDungeonRun } from "../../../simulated-dungeon-runs/index.ts";

interface DesignTargets {
  offensiveAllocationIntensity: NormalizedPercentage;
  averageMonsterEvasionByFloor: Map<FloorNumber, number>;
  averageMonsterCritAvoidanceByFloor: Map<FloorNumber, number>;
  averageMonsterPhysicalDamageReductionByFloor: Map<FloorNumber, number>;
  averageMonsterMagicalDamageReductionByFloor: Map<FloorNumber, number>;
  equipmentRequirementDerivationBases: EquipmentRequirementDerivationBasis[];
}

export class EquipmentAttributeRequirementsBalanceStep implements BalancingStep<
  DesignTargets,
  AverageMonsterEvasionByFloor,
  BaseItemAttributeRequirement[]
> {
  readonly name = BalancingStepName.EquipmentAttributeRequirements;
  constructor(readonly designTargets: DesignTargets) {}

  compute(): BaseItemAttributeRequirement[] {
    // - declare a designed allocationIntensity for character's investment in offensive power
    // - declare attributes (like strength, dexeterity) and their effect on a character's attack damage
    //
    // - create a dungeon encounter simulator in which can see
    //   - attributes available to characters after each encounter
    //   - loot drops after each encounter
    const simulatedDungeonRun = new SimulatedDungeonRun(
      [],
      null,
      [],
      this.designTargets.offensiveAllocationIntensity
    );
    // - run hundreds of simulated dungeon runs and record after each encounter the average damage
    //   a combatant would with their attack against a "target dummy" monster assuming monster evasion
    //   and crit avoidance from the design targets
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
}
