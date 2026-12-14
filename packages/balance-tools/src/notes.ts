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
// - declare the effect of attributes on accuracy. for example, "Dexterity"
//   can equal 1.5 accuracy per point.
// - declare the affixes on equipment, their chances to appear, and their ranges
// - calculate total accuracy available to a combatant by encounter based on available
//   equipment and attribute points
// - declare a designedAccuracyAllocationPercentage
// - derive expectedAccuracy in each encounter from (availableAccuracy * designedAccuraceyAllocationPercentage)
//   for all classes that don't tend to maximize dex for non-accuracy reasons (don't include bow users)
// MONSTER TOTAL EVASION
// - declare a designedAverageChanceToHit
// - derive monster evasion by floor from expectedAccuracy and designedAverageChanceToHit
// MONSTER SPIRIT
// - declare a spirit to magical damage reduction percentage ratio
// - declare a designedMagicalResistancePercentageFromAverageMonsterSpirit
// - derive an averageMonsterSpirit
// EQUIPMENT ATTRIBUTE REQUIREMENTS
// - declare a designed allocationIntensity for character's investment in offensive power
// - declare attributes (like strength, dexeterity) and their effect on a character's attack damage
// - create a dungeon encounter simulator in which can see
//   - attributes available to characters after each encounter
//   - loot drops after each encounter
// - run hundreds of simulated dungeon runs and record after each encounter the average damage
//   a combatant would with their attack against a "target dummy" monster with the agility/evasion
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
//   - the attributes we want to require (declare spirit, dexterity, strength based on the weapon's flavor)
//   - we may base requirements off of multiple simulated run types, like a weapon that should require some spirit
//     but mostly strength could be based off the "most melee attack damage on target dummy" run's 0.8 availability
//     percentile for its strength requirement, and the "most ice bolt damage on target dummy" run's 0.2 availability
//     percentile for its spirit requirement
// - re-run the dungeon simulations with the same goals, this time including the attribute requirements for equipment
// - goal performance numbers should be mostly the same, or slightly less
// - armor attributes now be derived based on the same strategy
// MONSTER PHYSICAL CRIT AVOIDANCE
// - derive from a designedPlayerPhysicalCritChance the designedMonsterPhysicalCritAvoidance
// MONSTER AGILITY
// - determine existing crit chance from the attack damage studies, average on each floor
// - assign monster agility such that their crit avoidance reaches the target
// MONSTER FLAT EVASION
// - determine evasion from agility
// - add evasion to reach the monster total evasion target from the monster
//   total evasion step
//
// MONSTER ARMOR CLASS
// - declare a designedKineticDamageReductionPercentageFromAverageMonsterArmorClass
// - find the average attack damage on target dummy a character can do room by room
//   using the same simulated dungeon runs as the equipment attribute requiment derivations,
//   making sure to include attribute requirements and newly calcluated agility when testing for the goal performance in
//   each encounter
// - derive monster armor class from averageTooltipMainHandDamage and
//   designedKineticDamageReductionPercentageFromAverageMonsterArmorClass
// MONSTER HP
// - we should already know a monster's defensive attributes against basic attacks from previous steps:
//   evasion, agility (and therefore crit avoidance), and armor class
// - run the simulated dungeon run with the "max attack damage on target dummy" goal, including the
//   armor class, agility and evasion, and the equipment attribute requirements
// - declare a designedAverageAttackActionsToKillMonster
// - derive the average monster's hp by floor based on the average damage on target dummys on that floor
//    and the designedAverageAttackActionTurnsToKillMonster
// PHYSICAL COMBAT ABILITY DAMAGE
// - declare a designedAverageCombatAbilityTurnsToKillMonster
// - declare a baseCombatAbilityManaCost
// - declare a baseCombatAbilityActionPointCost
// - declare a baseCombatAbilityCooldownTurnsCount
// - for physical damage actions, derive a damage, accuracy or armor penetration
//   increase to the basic attack such that the average sampled damage on the target dummy satisfies the
//   designedAverageManaCostingActionTurnsToKillMonster
// MAGICAL COMBAT ABILITY DAMAGE
// - for magical damage actions that can't be evaded, derive the damage from average monster hp and
//   designedAverageCombatAbilityTurnsToKillMonster. Assume they
//   have no elemental affinities and averageMonsterSpirit
// - for magical damage actions that can be evaded, increase the damage to account for monster evasion
// COMBAT ABILITY MANA COST
// - declare a designedPercentageOfManaPoolPerAbilityUse
// - for each CombatantClass, declare a designedSpiritAllocationIntensity and startingMana
// - for each ability, declare a manaCostMultiplier based on perceived effectiveness
// CHARACTER HP
// - declare a designedHpAllocationIntensity
// - run an hp enjoyer goal study
// - find the average hp characters have at each encounter
// MONSTER ACCURACY
// - declare a designedMonsterHitChance
// - determine the average evasion of player characters from the character attack damage study
// - derive an averageMonsterAccuracy by floor
// MONSTER ATTACK DAMAGE
// - from the character hp study and the character attack damage study, find a character's
//   hp, armor class, evasion, block chance and evasion in each encounter
// - for mages, use the magic damage study
// - create character target dummies with these stats for each floor representing an average
//   player character on the floor
// - declare a designedAverageTurnsMonsterToKillCharacterWithAttack
// - derive the average attack damage from whatever number sampled against the player target dummies
//   meets the designedAverageTurnsMonsterToKillCharacterWithAttack
// MONSTER COMBAT ABILITY DAMAGE
// - declare a designedAverageTurnsMonsterToKillCharacterWithCombatAbility

//
//
// SPEED
// - deferred until better understanding speed tiers
//
// - block chance effect
// - shield user goals
// - parry chance effect
