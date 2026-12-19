// PURPOSE
// "[numbers] don’t exist in a vacuum, but only in comparison with other numbers"
// - Game Balance 2022 Ian Scheiber and Brenda Romero
//
// - develop an automated pipeline to allow for quickly balancing
// any value or relationship between values in the game
//
// example situation
// - we find that equipment upgrades don't feel impactful for players
//   so we might increase the value range of affix rolls on magical
//   equipment. Now the total attributes a character can have has increased
//   and all monster's attributes must rebalance to account for that.
//

// Auto Balancing Pipeline - order of derivation
// BASELINE/FLAVOR
// - make attributes with arbitrary effects on attack damage
//   - declare system by which attributes are acquired
//     - equipment affixes
//     - discretionary points
//     - inherent
// - declare set of weapons with arbitrary damage ranges and no requirements
// - declare a set of armors with arbitrary armor class and no requirements
// - declare equipment drop rates by encounter
//
// PLAYER ACCURACY
// - declare the effect of attributes on accuracy. for example, "Technique"
//   can equal 1.5 accuracy per point.
// - declare the affixes on equipment, their chances to appear, and their ranges
// - calculate total accuracy available to a combatant by encounter based on available
//   equipment and attribute points
// - declare a designedAccuracyAllocationPercentage
// - derive expectedAccuracy in each encounter from (availableAccuracy * designedAccuraceyAllocationPercentage)
//   for all classes that don't tend to maximize tec for non-accuracy reasons (don't include bow users)
// MONSTER TOTAL EVASION
// - declare a designedAverageChanceToHit
// - derive monster evasion by floor from expectedAccuracy and designedAverageChanceToHit
// EQUIPMENT ATTRIBUTE REQUIREMENTS
// - declare a designed allocationIntensity for character's investment in offensive power
// - declare attributes (like strength, dexeterity) and their effect on a character's attack damage
// - create a dungeon encounter simulator in which can see
//   - attributes available to characters after each encounter
//   - loot drops after each encounter
// - run hundreds of simulated dungeon runs and record after each encounter the average damage
//   a combatant would with their attack against a "target dummy" monster with the evasion
//   derived earlier
// - have characters assign attributes that lead to the best damage on the target dummies, limited by the
//   designedAttackDamageAllocationIntensity
// - record the attributes after each encounter
// - record the availability of each weapon type by encounter. for example a "Short Sword" may be available
//   from floors 2-4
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
//
//
// PLAYER CHARACTER PERFORMANCE AFTER EQUIPMENT REQUIREMENTS
// WITH PLAYER CHARACTER HIT POINTS INTERMEDIATE STEP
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
// MONSTER ATTACK DAMAGE INTERMEDIATE STEP
// - declare a designedAverageTurnsMonsterToKillCharacterWithAttack
// - declare a designedMonsterHitChance
// - declare a designedAveragePhysicalDamageReductionFromCharacterBaseArmor
// - derive the average attack damage from designedAverageTurnsMonsterToKillCharacterWithAttack,
//   averagePlayerCharacterHitPoints, designedAveragePhysicalDamageReductionFromCharacterBaseArmor
//   and designedMonsterHitChance
//
// ARMOR CLASS PHYSICAL SURVIVABILITY SCORE
// - because armor class doesn't deter magical attacks, its affix ranges should have values
//   that translate to greater physical survivability than hit points affix value ranges do
// - this does not mean one point of armor class has greater physical survivability than one
//   point of hit points, rather that allocating an attribute or gear affix to them would have
//   an equitable outcome vs allocating toward hit points
// - declare a designedPercentageOfMonsterAttacksAreMagical
// - the physical survivability of armor class allocations should equal the physical survivability
//   of a hit point allocation modified by the designedPercentageOfMonsterAttacksAreMagical for armor class
//
// EVASION SURVIVABILITY SCORE
// - because evasion doesn't deter un-evadable attacks its affix ranges should have
//   values that translate to greater survivability than hit points affix value ranges do
// - this does not mean one point of evasion has greater physical survivability than one
//   point of hit points, rather that allocating an attribute or gear affix to it would have an equitable outcome
//   vs allocating toward hit points
// - the value of a hit point affix range vs a fitness affix range could be determined because we know the contribution
//   of fitness to evasion (estimated as 0.5) and the physical survivability value of evasion
//
// CONTRIBUTION OF EVASION FROM FITNESS AND TECHNIQUE
// - comparing the allocation of a max rolled affix in fitness with an allocation to
//   a same tier affix in hit points
//
// BLOCK, PARRY AND COUNTERATTACK PHYSICAL SURVIVABILITY SCORES
// - open question
//
// MONSTER ARMOR CLASS
// - declare a designedKineticDamageReductionPercentageFromAverageMonsterArmorClass
// - derive monster armor class from avgMosterTakenPerAttackActionByFloor and
//   designedKineticDamageReductionPercentageFromAverageMonsterArmorClass
// - since we are now using equipment requirements, we can record the player character's hit points, mana,
//   armor class and evasion to use in later steps
//
// MONSTER HP
// - declare a designedAverageAttackActionsToKillMonster
// - derive the average monster's hp by floor based on the average damage on target dummys on that floor
//    and the designedAverageAttackActionTurnsToKillMonster
//
// MONSTER ACCURACY
// - declare a designedMonsterHitChance
// - determine the average evasion of player characters from the monster armor class study
// - derive an averageMonsterAccuracy by floor
//
// PHYSICAL COMBAT ABILITY DAMAGE
// - declare a designedAverageCombatAbilityTurnsToKillMonster
// - declare a baseCombatAbilityManaCost
// - declare a baseCombatAbilityActionPointCost
// - declare a baseCombatAbilityCooldownTurnsCount
// - for physical damage actions, derive a damage, accuracy or armor penetration
//   increase to the basic attack such that the average sampled damage on the target dummy satisfies the
//   designedAverageManaCostingActionTurnsToKillMonster
//
// MAGICAL COMBAT ABILITY DAMAGE
// - for magical damage actions that can't be evaded, derive the damage from average monster hp and
//   designedAverageCombatAbilityTurnsToKillMonster. Assume they
//   have no elemental affinities and averageMonsterSpirit
// - for magical damage actions that can be evaded, increase the damage to account for monster evasion
// COMBAT ABILITY MANA COST
// - declare a designedPercentageOfManaPoolPerAbilityUse
// - for each CombatantClass, declare a designedSpiritAllocationIntensity and startingMana
// - for each ability, declare a manaCostMultiplier based on perceived effectiveness
// MONSTER COMBAT ABILITY DAMAGE
// - declare a designedAverageTurnsMonsterToKillCharacterWithCombatAbility

//
// --- DEFERRED ---
// MONSTER CRIT EVASION
// - now that crit chance is not boosted by main attributes
//   we can probably put it at zero for average monsters
//
// MONSTER MAGICAL DAMAGE REDUCTION
// - deferred, most monsters won't have this
// - can later design a magically resistent monster
//
// SPEED
// - deferred until better understanding speed tiers
//
// - block chance effect
// - shield user goals
// - parry chance effect
//
// claude idea for solving player hp / ac / evasion ( survivability )
//
// Yes, it's a circle, but a rough first guess at defenses is enough to break it. You already do this for monster evasion: you estimate player accuracy as available × designed percentage without knowing what players actually chose.

// 1. Estimate an average character per floor, with no solver choices:
// - HP: inherent HP at the expected level, plus available HP × a designed percentage
// - AC: the existing armor class study, which already uses DESIGNED_ARMOR_CLASS_ALLOCATION_PERCENTAGE = 0.4
// - Evasion: not needed yet. You declare the average hit chance, so it's already known.

// 2. Solve for monster damage. With T as the designed number of attack actions to kill a character and h as the hit chance, the average character should die after T attacks:

// h × T × D = HP × (1 + AC / (2.5 × D))

// D = (HP + √(HP² + 1.6 × h × T × HP × AC)) / (2 × h × T)

// For example, 100 HP, 20 AC, an 80% hit chance and T = 5 gives D ≈ 31.

// 3. Run the survivability study with that D. Characters now make real choices, and you record their actual HP, AC and evasion.

// 4. Solve for D again from those recorded stats, using the same formula. This also gives you the real monster accuracy: averageEvasion + 80.

// 5. Repeat steps 3 and 4 if D moved noticeably, say by more than 5%. Otherwise, you're done.

// I'd expect this to settle in a pass or two, because D has only one job in the study: setting how much a point of AC is worth relative to HP. One point of AC is worth HP / (2.5 × D + AC) HP. For a character with 100 HP and 20 AC, that's 1.74 HP at D = 15 and 1.43 at D = 20. So a guess that's off by a third moves the exchange rate by only about 18%, which changes the solver's pick only when two items were already close.

// In the pipeline, that becomes three steps:
// 1. EstimatedMonsterAttackDamage: steps 1 and 2 above.
// 2. PlayerCharacterSurvivability: the study, using the estimated damage.
// 3. MonsterAttackDamage and MonsterAccuracy: the final values, from the study's results.

// I'd start with a single pass and have the last step report how far the final D landed from the estimate. If the gap is small on every floor, you never need to build the loop.
