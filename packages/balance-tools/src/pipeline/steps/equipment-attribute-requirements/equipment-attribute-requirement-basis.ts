// in the spreadsheet we declare for each equipment one or more rows which define
// the combatant which we will derive attribute requirements from. What goal were they
// chasing and what was their party composition. For example, a RingMail body armor may
// have the Strength requirements equal to the average 2h Warrior chasing attack damage
// in a group with a dual wield rogue and a shield warrior, but also the Spirit requirements
// of a mage chasing ice bolt damage in a party with a bow rogue and a shield warrior.
// We will also include the "availability percentile" as part of the target like for the Spirit
// from the mage, it would be the spirit of the mage in the room at which 20% of runs have
// seen a RingMail, but for the Strength from the warrior it could be their strength in the room
// at which 50% of runs have seen a RingMail.
export interface EquipmentRequirementDerivationBasis {
  // - which equipment base item
  // - which character profile
  // - what was their party composition
  // - availability percentile
}
