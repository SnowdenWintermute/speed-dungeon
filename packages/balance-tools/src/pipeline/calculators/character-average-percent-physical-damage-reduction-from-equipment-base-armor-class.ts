// - We will derive AC affix physical damage percentage from a declared
//   ratio to the physical %DR provided by average base armor class.
// - This ensures that AC affixes don't outclass the value of base armor.
// - Early floors disproportionately drop weak (cloth, leather), so deriving
//   deriving the affix %DR based on the average floor for the affix and
//   the average %DR from base armor available on that floor would mean
//   early AC affix %DR would be very low.
// - Later we will constrain hit point affixes to a minimum range like 1-5
//   and also require that those values represent the same Survivability
//   rating as a same tier AC affix.
// - With 1-5 representing the same Survivability as a low %DR, a character's
//   base HP would need to be enormous
// - This would also cause affix tiers to provide a widely varying amount of
//   Survivability by tier
// - To avoid this problem, we will use the average %DR provided by base armor
//   across all floors by summing the %DR provided by base armor on each floor
//   and dividing by the floorCount

import { NormalizedPercentage } from "@speed-dungeon/common";

interface DesignTargets {
  // how we expect and intend players to distribute their discretionary attribute points and gear
  // equipment decisions
  designedDefensivePowerAllocationIntesity: NormalizedPercentage;
}

export class CharacterAveragePhysicalDamageReductionFromBaseArmorCalculator {
  constructor(private designTargets: DesignTargets) {}

  compute(
    baseArmorPhysicalDamageReductionCalculator: CharacterAveragePhysicalDamageReductionFromBaseArmorCalculator
  ) {
    //
  }
  // - all characters will wear armor, but not all will wear shields. Use the designedDefensivePowerAllocationIntesity
  //   to determine the averageCharacterPhysicalDamageReductionFromBaseArmorClassOnWornShields
  //   across all floors, and add it to the above.
  // - we should now know the averageCharacterPhysicalReductionFromWornEquipmentBaseArmorClassOnAverageFloor
  //
}
