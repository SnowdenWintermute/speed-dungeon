import { CombatantManager } from "../adventuring-party/combatant-manager.js";
import { CombatantId, EntityId } from "../aliases.js";
import { BASE_XP_PER_MONSTER, BASE_XP_LEVEL_DIFF_MULTIPLIER } from "../app-consts.js";
import { Combatant } from "../combatants/index.js";
import { Consumable } from "../items/consumables/index.js";
import { Equipment } from "../items/equipment/index.js";
import { LootGenerator } from "../items/loot-generation/loot-generator.js";
import { getMonsterRewardProfile } from "../monsters/monster-reward-profiles.js";
import { MonsterType } from "../monsters/monster-types.js";

export class BattleRewardsCalculator {
  constructor(private lootGenerator: LootGenerator) {}

  generateVictoryLoot(
    floor: number,
    defeatedCombatantTypes: MonsterType[]
  ): {
    equipment: Equipment[];
    consumables: Consumable[];
  } {
    const equipment: Equipment[] = [];
    const consumables: Consumable[] = [];

    for (const monsterType of defeatedCombatantTypes) {
      if (monsterType === null) {
        continue;
      }
      const rewardProfile = getMonsterRewardProfile(monsterType);
      const monsterLoot = this.lootGenerator.generateLootFromProfile(rewardProfile, floor);
      equipment.push(...monsterLoot.equipment);
      consumables.push(...monsterLoot.consumables);
    }

    return { equipment, consumables };
  }

  generateExperiencePoints(
    combatantsReceivingExperience: Combatant[],
    defeatedCombatants: {
      monsterType: MonsterType;
      level: number;
    }[]
  ) {
    const experiencePointChanges: Record<CombatantId, number> = {};

    const defeatedMonsters = defeatedCombatants.map(({ monsterType, level }) => {
      const experience = getMonsterRewardProfile(monsterType).experience;
      return {
        level: level,
        experience,
      };
    });

    const combatantsEligableToReceiveExpCount = combatantsReceivingExperience.length;

    for (const combatant of combatantsReceivingExperience) {
      const { classProgressionProperties } = combatant.combatantProperties;

      let totalExpToAward = 0;

      for (const defeatedMonster of defeatedMonsters) {
        const baseExp = defeatedMonster.experience / combatantsEligableToReceiveExpCount;
        const levelDifference =
          classProgressionProperties.getMainClass().level - defeatedMonster.level;
        const diffMultiplier = BASE_XP_LEVEL_DIFF_MULTIPLIER * Math.abs(levelDifference);

        const sign = levelDifference > 0 ? -1 : 1;
        const expToAwardForThisMonster = Math.max(0, baseExp + baseExp * diffMultiplier * sign);
        totalExpToAward += expToAwardForThisMonster;
      }

      experiencePointChanges[combatant.getEntityId()] = Math.floor(totalExpToAward);
    }

    return experiencePointChanges;
  }

  awardLevelups(combatantManager: CombatantManager) {
    const levelUps: Record<EntityId, number> = {};
    const partyMembers = combatantManager.getPartyMemberCombatants();
    for (const combatant of partyMembers) {
      const { combatantProperties } = combatant;
      const newLevelOption = combatantProperties.classProgressionProperties.awardLevelups();
      if (newLevelOption !== null) {
        levelUps[combatant.entityProperties.id] = newLevelOption;
      }
    }
    return levelUps;
  }
}
