// in the spreadsheet we declare for each equipment one or more rows which define
// the combatant which we will derive attribute requirements from. For example, a RingMail
// body armor may have the Strength requirements equal to the Warrior, but also the Spirit
// requirements of a mage.
//
// We will also include the "availability percentile" as part of the target like for the Spirit
// from the mage, it would be the spirit of the mage in the 20% earliest rooms in which a RingMail
// was seen in a run, but for the Strength from the warrior it could be their strength in the room
// at which 50% of runs which have seen a RingMail.
//
// a RingMail may only drop in 40% of all runs, so we must scale this off the runs where it did drop

import type {
  CombatantClass,
  CombatAttribute,
  EquipmentBaseItem,
  NormalizedPercentage,
} from "@speed-dungeon/common";

export interface EquipmentRequirementDerivationBasis {
  baseItem: EquipmentBaseItem;
  attribute: CombatAttribute;
  mainClass: CombatantClass;
  availabilityPercentile: NormalizedPercentage;
}
