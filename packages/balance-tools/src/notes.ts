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
// - declare a designedAverageMonsterHitChance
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
// - declare a designedPercentageOfMonsterDamageIsMagical
// - the physical survivability of armor class allocations should equal the physical survivability
//   of a hit point allocation modified by the designedPercentageOfMonsterDamageIsMagical for armor class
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
//
// ANOTHER METHOD
// - derive the defensive affix values from designed intended
//   benefits
// - let's say
//     - designedSurvivabilityBonusFromShieldBlocks  = 0.3
//     - designedSurvivabilityBonusFromBaseHeadgear  = 0.3
//     - designedSurvivabilityBonusFromBaseBodyArmor = 0.6
//     - designedSurvivabilityBonusFromShieldArmor   = 0.3
//     - designedSurvivabilityBonusFromSingleAffix   = 0.2
//

// NOTES AFTER AC STEP ATTEMPT 1
// - problem: ac percent affix should be roughly equivalent to flat ac affix assuming an average base
//   armor class, but flat affix are currently very high because hp affix values represent a large percentage
//   of total character surivivability, and therefore flat ac affix values are very high compared with the base
//   armor class values, which we want to set ourselves
// - we want to set
//   - base armor class damage reduction by armor category
//   - average damage reduction from armor class affix
//   - minimum affix range widness (a rollable range of 1-4 has a widness of 4)
//   - affix range wideness increasing slope (how do affix ranges widen as floors get higher)
// - problem: because we are basing armor class affix value ranges off hit point affix value ranges, and those ranges
//   are already set before this step, it may turn out that in order to make the AC values equitable they
//   will be much larger than the base item AC values which we are setting based off designed base armor
//   damage reduction. If that is undesirable we could tune values to adjust it:
//     - Increase player HP per level, thereby making HP affixes give a lower percent of a player's total HP pool
//     - Decrease HP affix ranges
//     - Increase base armor set damage reduction values, especially low tier ones like cloth
// - solution: declare the percent surivivability that an armor class affix provides vs an average
//   available base armor, and derive outward. More explained in the newer notes
//
// - desired traits
//   - affix value ranges should be large enough to have meaningful differences in rolls, like rolling 1-2 is not
//     enough. A minimum range of 4 but better like 6 or 12. Declaring the "wideness" of the range is desireable. Since
//     some affix ranges are based on others, like how we are basing AC off HP, and presumably later evasion, it should
//     be possible by tuning the HP values of characters per level, but rather than tweak-and-see, it would be better
//     to declare the desired outcome and compute from that the character's hp per level from all inherent sources
//     (inherent fitness per level, inherent hp per level), then we would have to determine how much of that hp
//     comes from flat hp per level and how much from fitness per level. Also important is the fitness to hp ratio
//     because the fitness affix ranges should conform to the affix minimum range wideness.
// - interested in knowing
//   - the ceiling of max damage reduction assuming perfect armor vs avg monster damage by floor
//
// DERIVING PLAYER AVERAGE HIT POINTS FROM FLAT AC AFFIX PERCENT OF AVERAGE BASE ARMOR CLASS
// Average player character hit points are a combination of
// - main and support class level
// - inherent hp per combatant class level, including support class
// - inherent fitness per level
// - the fitness to hit points ratio
// - average access to hit point and fitness affixes on equipment
// - discretionary attribute points per level
// - designed survivabilty allocation intensity
// Design targets
// - declare the minimumAffixRangeSize. No affix should have fewer than
//   minimumAffixRangeSize possible rolls.
// - if fitness gives flat hp, and the minimumAffixRangeSize is 3, and the flat HP affix
//   should give more hp than a fitness affix (because fitness gives other attributes)
//   then fitness (and all other core attribute) affix ranges can start at 1-3
// - declare some fitness affix value to hp affix value ratio, say 1.5, so hp affix
//   value ranges start at 1-5 (if we Min() the min and Max() the max in the range)
// - run a dungeon loot drop study to determine the player character's average access
//   to defensive affixes. On each floor, in each equipment slot, count the average
//   available affixes and their tiers.
// - we should now know the average count and average tier of defensive affixes
//   equipped by characters on each floor, assuming they fully commit to allocating
//   to defense
// - use the designedDefensivePowerAllocationIntesity to determine how many
//   defensive affixes and what average tier they would be for a player character
//   on each floor
// - we know the average hp provided by a flat affix per tier, the availability of
//   each affix tier by floor, and the average count and tier of equipped defensive
//   affixes, so we should know the average HP from affixes if all defensive affixes
//   were flat hp.
// - declare a designedPercentTotalCharacterSurivabilityContributedFromWornAffixes
//   meaning assuming the character wearing average count and tier affixes at
//   the designedDefensivePowerAllocationIntesity, each affix contributes the
//   declared percentage of the character's total surivivability, which in this
//   study is all hit points
// - for now we will represent all surivivability as hit points. later we can fill in
//   survivability from evasion from inherent fitness, armor class from base armor, etc.
// - if we know hp affix values, designedPercentTotalCharacterSurivabilityContributedFromWornAffixes
//   and designedDefensivePowerAllocationIntesity, we can infer averageSurvivabilityFromNonAffixSourcesAsHitPoints
// - with averageSurvivabilityFromNonAffixSourcesAsHitPoints, we can infer averageCharacterSurvivabilityAsHitPoints
//   by floor
// - with designedMonsterTurnsToKillPlayerCharacter and averageCharacterSurvivabilityAsHitPoints we can infer
//   averageMonsterAttackDamageByFloor
// - with averageMonsterAttackDamageByFloor, and designedPercentageOfMonsterAttackDamageIsMagical, we can
//   start to understand the surivivability provided by armor class
// - for each armor category, we can declare the averagePhysicalSurivabilityForArmorSetByCategory, for example
//   we can say that wearing a full set of cloth armor (headgear and body armor) on the average floor each
//   piece would be available on would provide 0.1 reduction vs the average physical attack on that floor
//     .An example plate headgear called "Helm" drops on floors 1-3
//     .We declare that a full set of plate armor should provide 0.33 physical damage reduction
//      against the average monster attack on floors it is available on
//     .the average floor to find this helm is 2
//     .the average monster attack on floor 2 deals 15 damage
//     .headgear provide one third of an armor set's physical damage reduction
//     .the helm should provide one third the armor class which would give .33 damage reduction against
//      an attack of 15 damage. That is different than the armor class needed to give 1/3 the reduction of 0.33,
//      which would be less.
// - instead of using the average floor an armor can drop, we could use the loot drop dungeon simulation
//   run to get the average floor each armor is actually worn on, which may provide a more accurate
//   representation of the availability of armor. Since armor class isn't known, the study characters
//   could prefer armor of higher item level, higher armor category, or a ranked list we provide
// - we know the average damage of a monster attack on each floor, and the damage reduction of
//   each armor piece by floor, but we don't know the armor class values yet
// - we must determine the armorClassScalingModifier
// - declare the armor class of the lowest level cloth headgear, a "cap"
// - knowing the floors the cap can drop, and the average damage on those floors
//   and the damage reduction of a cap, we can calculate the armorClassScalingModifier
// - knowing the armorClassScalingModifier and the damage reduction for every armor vs an average
//   attack it would be hit by, the average monster attack damage on each floor, and the average floor
//   each armor would be found on, we can calculate the armor class of every base armor
// - knowing the survivabilty contribution of an affix, and the survivabilty contribution of armor class
//   we can derive the flat armor class affix ranges
// - at this point we can see if armor class affix ranges are much higher than average base armor class
//
//
//
//
//
// - declare the average physical damage reduction from the base armor class
//   provided by a full set (headgear and body armor) of each armor category
//   versus the average monster attack damage of a monster on the average floor
//   at which each piece of armor is available.
// - declare the designedAveragePhysicalDamageReductionFromShieldArmorClass for each shield size
// - we should now know the average physical damage reduction of each base armor and shield
//
// - the first floors disproportionately drop cloth armor, so our plan to base
//   the affixes of average base armor class available on the floors each affix is
//   available on would skew the numbers on lower floors. The problem is that because
//   base armor is weak on low floors, and AC affix values are a percentage of available
//   base armor, that the AC affix values would be lower than average. This affects
//   inherent base hit points per level such that it couldn't be constant (we would need a
//   per-level table with bespoke values). We will instead use the average available physical damage
//   reduction percentage from base armor class across all floors.
// - declare a designedDefensivePowerAllocationIntesity representing how we expect or
//   intend players to distribute their discretionary attribute points and gear
//   equipment decisions
// - all characters will wear armor, but not all will wear shields. Use the designedDefensivePowerAllocationIntesity
//   to determine the averageCharacterPhysicalDamageReductionFromBaseArmorClassOnWornShields
//   across all floors, and add it to the above.
// - we should now know the averageCharacterPhysicalReductionFromWornEquipmentBaseArmorClassOnAverageFloor
//
// - declare what percent of "base armor set" physical reduction a single flat AC affix
//   should provide, say 0.2. If base armor set provides 0.5 reduction, an affix would
//   provide 0.1 reduction in this example. Include a portion of shield's reduction based on
//   designedDefensivePowerAllocationIntesity
// - Apply the designedPercentageOfMonsterAttackDamageIsMagical
//   to find flat AC affix reduction percentages against all average monster damage,
//   accounting for the fact that some percent of attacks won't be reduced by armor class.
// - we should now know the percent total damage reduction a single flat AC affix provides
//   against average monster attacks on the average floor
//
//
// - for hp affix values to provide equivalent survivabilty as armor class affixes
//   they need to be measured in the same units. These units are "assuming a character
//   wearing armor with average base AC values and no AC affixes, how much would the attribute
//   value (armor class or hit points) increase the total damage this character take before
//   dying, as a percentage". We can call this number "survivabilty".
// - we can know this value for armor class affixes based on their percent reduction, before
//   we know their flat values.
//
// - averageCharacterDamageReductionFromBaseArmorClassOnWornShields = the average reduction from armor class available from shields
//   on each floor, * the designedDefensivePowerAllocationIntesity to represent that only a portion of characters
//   are wearing a shield. Only the best three (MAX_PARTY_SIZE) shield options should be counted when determinining this
//   availability in the simulated dungeon runs.
//
// - avgBaseArmorReductionOnFloor = average reduction of the armor sets available on that floor
//     + averageCharacterDamageReductionFromBaseArmorClassOnWornShields on that floor
//   - used to determine monster attack damage on each floor
// - avgBaseArmorReductionOnAverageFloor = the average of avgBaseArmorReductionOnFloor across all floors
//   - used to determine the survivability of affixes
//
// - survivability of an armor class affix =
//   (1 - avgBaseArmorReductionOnAverageFloor) / (1 - avgBaseArmorReductionOnAverageFloor - affixReduction) - 1
//
// - Knowing the hp affix flat value ranges, their availability,
//   and the predicted count worn, we know the average hit points from worn affixes
// - we know the surivivability that an hp affix must be worth, so using some modification of
//   the surivivability formula we should be able to work out "how much 'missing' hit points
//   does the average character need to make the average affix equal the correct survivabilty
//   given that they will also have these average hit points from affixes". We need to solve for
//   the hp they would have from other sources
// - for each floor, hpFromOtherSources =
//   (avgFlatHpAffixValue / avgArmorClassAffixSurvivability) - avgHitPointsFromAllWornAffixes
// - "other sources" means hp from inherent and allocated fitness, and inherent
//   hp per character level
// - based on designedDefensivePowerAllocationIntesity and allocatable attributes per
//   character level, and the fitness to hit points ratio, we know a character's
//   hp from fitness by level (before inherent fitness)
// - what remains is to give characters flat hp or fitness per level to make up the difference, ideally
//   a mix. the floor by floor missing hp will not be constant.
// - first, we have declared some inherentFitnessPerLevel for each CombatantClass, and the fitnessToHitPointRatio,
//   so some of this "missing hp" will be accounted for from that.
// - we will also know the discretionaryPointsAllocatedToFitnessPerLevel from the designedDefensivePowerAllocationIntesity and
//   how many attribute points per level a combatant will have. This will change if we include or exclude support classes
//   from the calculation. Likely we will include support class as a portion or designedLikelyhoodToHaveFullyLeveledSupportClass.
// - If hpFromInherentFitness and hpFromDiscretionaryPointAllocations is above total hp from other sources,
//   we should throw.
//
// - we want to find the values that contribute to inherentHp such that design targets
//   for the surivivability of hit point affixes are met. These are
//     .inherentHitPointsAtLevelOne = how much base hp does a character start with
//     .inherentHitPointsGainedAtFirstLevelUp = how much hp does a character gain from going from level 1 to 2
//     .inherentHitPointsPerLevelAdditive = each levelup gives either an increasing amount of hp than the last
//      levelup gave, or the same amount. Each levelup would give
//      inherentHitPointsGainedAtFirstLevelUp + inherentHitPointsPerLevelAdditive * ( newlyGainedLevel - 2 )
//   We can use a "least squares fit" equation to derive these values such that the flat hit point affix
//   value ranges best represent the designed survivabilty value of an average hit point affix. In other words,
//   if we know the target survivabilty value of the average hp affix on each floor should be X,
//   we can derive the three values above such that the average hp affix tier available on each floor is
//   average close to that survivability score. Subtract hpFromDiscretionaryPointAllocations and hpFromInherentFitness
//   before the least squares fit.
// - flatInherentHpByLevel = (inherentHitPointsAtLevelOne
//     + inherentHitPointsGainedAtFirstLevelUp * (level - 1)
//     + inherentHitPointsPerLevelAdditive * (level - 1) * (level - 2) / 2)
//
// - character combatant class can be differentiated by some "percent share of average hp per level"
//   such that the average character gets the average hp per level, but warriors get 1.2, rogues 1
//   and mages 0.8, as long as they average out to 1.
//
//
// - declare the chances for each shield to block, how much damage each shield blocks, and the
//   designedPercentageOfMonsterMagicalDamageIsBlockable. From that and the designedDefensivePowerAllocationIntesity,
//   we can assume the average benefits of a shield for the average character to their survivabilty.
// - add improved blocking from attribute allocations, determined from the CharacterPerformanceAfterEquipmentRequirements
//   for what allocations they would likely have
//
// - for each shield size, find how much blocking adds to a shield wearer's survivability
//   - averagePhysicalReductionFromBaseArmorClassWithShield = (averageBaseArmorReductionAcrossFloorsBeforeShields
//       + designedAverageDamageReductionFromShieldArmorClass)
//       / (1 - designedPercentageOfMonsterAttackDamageIsMagical)
//   - we should know averageBlockChanceOfShieldWearer and tooltipBlockDamageReduction from average allocated attributes
//     and declared shield block chance and block reduction values
//   - physicalDamagePreventedPerBlock = the percent of a physical hit's total damage that a block prevents. Will be greater
//     than tooltipBlockDamageReduction because armor class will be applied after the block and will benefit from
//     the hit being a smaller number
//     - 1 - (1 - tooltipBlockDamageReduction)^2
//           / (1 - tooltipBlockDamageReduction * (1 - averagePhysicalReductionFromBaseArmorClassWithShield))
//   - averagePercentPhysicalDamageTakenBeforeBlocking =
//     - (1 - designedPercentageOfMonsterAttackDamageIsMagical) * (1 - averagePhysicalReductionFromBaseArmorClassWithShield)
//   - averagePercentDamageTakenBeforeBlockingIncludingMagical =
//     - averagePercentPhysicalDamageTakenBeforeBlocking + designedPercentageOfMonsterAttackDamageIsMagical
//   - averageDamagePreventedByBlocking = averageBlockChanceOfShieldWearer
//       * (averagePercentPhysicalDamageTakenBeforeBlocking * physicalDamagePreventedPerBlock
//         + designedPercentageOfMonsterAttackDamageIsMagical
//           * designedPercentageOfMonsterMagicalDamageIsBlockable * tooltipBlockDamageReduction)
//   - averageSurvivabilityFromBlocking
//     - averagePercentDamageTakenBeforeBlockingIncludingMagical /
//       (averagePercentDamageTakenBeforeBlockingIncludingMagical - averageDamagePreventedByBlocking) - 1
//     - example: 0.785 / (0.785 - 0.092) - 1 = 0.13
// - find the mean averageSurvivabilityFromBlocking of the shield sizes, then multiply it by
//   designedDefensivePowerAllocationIntesity to get averageCharacterSurvivabilityFromBlocking
//
//
// - now knowing the totalHpPerFloor of an average character, assuming they put all defensive allocations into,
//   hit points and that hit points were the only allocatable defensive attribute,
//   and knowing the average shield block benefits we can determine the attack damage of monsters on each floor
//   - monsterAttackDamageOnFloor = averagePlayerCharacterTotalHpOnFloor
//       * (1 + averageCharacterSurvivabilityFromBlocking)
//       / (designedMonsterTurnsToKillPlayerCharacter * designedMonsterHitChance * (1 - avgBaseArmorReductionOnFloor))
//
// - determine the armorClassEquationModifier. We'll declare
//   what armor class some low level item should have, a cloth cap, how much damage it
//   should reduce, and how much damage a character wearing it is likely to take. That will
//   give us the modifier, and therefore we can derive the values for other armors.
// - from monster damage, and designedPercentageOfMonsterAttackDamageIsMagical, we can determine the
//   affix values for base armor and flat armor class affixes. Base armor values can be solved from
//   average monster attack damage on the average floor each piece of armor can drop on, what armor category
//   or shield size it is, and if it is a headgear/body armor.
//   physicalReduction = declared reduction / (1 - designedPercentageOfMonsterAttackDamageIsMagical)
// - from that, we can determine the percent armor class affix values such that they on
//   average provide same percent damage reduction as flat
