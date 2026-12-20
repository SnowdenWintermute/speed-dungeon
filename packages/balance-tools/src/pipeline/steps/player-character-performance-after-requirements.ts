import { BaseItemAttributeRequirement, FloorNumber } from "@speed-dungeon/common";
import { BalancingStep } from "../balance-pipeline-step.ts";
import { BalancingStepName } from "../step-names.ts";

interface PlayerCharacterPerformanceAfterEquipmentRequirements {
  playerCharacterAverageAttackDamageByFloor: Record<FloorNumber, number>;
  playerCharacterAverageSurvivabilityByFloor: Record<FloorNumber, number>;
  playerCharacterAverageEvasionByFloorBeforeEquipment: Record<FloorNumber, number>;
}

export class PlayerCharacterPerformanceAfterEquipmentRequirementsBalanceStep implements BalancingStep<
  undefined,
  BaseItemAttributeRequirement[],
  PlayerCharacterPerformanceAfterEquipmentRequirements
> {
  public designTargets: undefined;
  readonly name = BalancingStepName.PlayerCharacterPerformanceAfterEquipmentAttributeRequirements;

  compute(
    equipmentAttributeRequirements: BaseItemAttributeRequirement[]
  ): PlayerCharacterPerformanceAfterEquipmentRequirements {
    // - find the average attack damage on target dummy a character can do room by room
    //   using the same simulated dungeon runs as the equipment attribute requiment derivations,
    //   making sure to include attribute requirements testing for the goal performance in
    //   each encounter
    // - declare a concept of "physical survivability", which is one to one with hit points
    // - replace evasion and armor class affixes with same tier hit points affixes
    //   because we do not yet know the physical survivability value of non-hp attributes
    // - remove armor class from all equipment
    // - have characters assign remaining attributes to fitness and affixes to hp
    //   (replace all flat armor class, armor percent, and evasion affix with +hp on rolled equipment)
    // - output the averagePlayerCharacterHitPoints by floor
    // - output the averagePlayerCharacterAttackDamageByFloor, now respecting equipment requirements
    // - declare the evasion ratio to attributes it is derived from (fitness and technique)
    // - output the averagePlayerCharacterEvasionByFloorBeforeEquipment
    //
    throw new Error("not implemented");
  }
}
