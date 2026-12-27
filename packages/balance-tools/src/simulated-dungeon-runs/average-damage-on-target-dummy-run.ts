import { ClassProgressionProperties, DEEPEST_FLOOR, DungeonRoomType } from "@speed-dungeon/common";
import { SimulatedDungeonRun } from "./index.ts";
import { BestImprovementAttributeAllocationSolver } from "../solvers/best-improvement-attribute-allocation.ts";

interface Report {
  placeholder: string;
}

export class AverageDamageOnTargetDummySimulatedDungeonRun extends SimulatedDungeonRun<Report> {
  simulateRun(): Report {
    const { dungeonExplorationManager } = this.party;

    // generate the unexplored room types for floor 1
    dungeonExplorationManager.enterNewFloor(this.dungeonGenerationPolicy, false, {
      isDescending: false,
    });

    // for each monster room on each floor
    for (
      let currentFloor = dungeonExplorationManager.getCurrentFloor();
      currentFloor <= DEEPEST_FLOOR;
      currentFloor += 1
    ) {
      while (dungeonExplorationManager.unexploredRoomsExistOnCurrentFloor()) {
        const currentRoomType = dungeonExplorationManager.popNextUnexploredRoomType();
        const monsterRoomTypes = [DungeonRoomType.MonsterLair, DungeonRoomType.BossLair];
        if (!monsterRoomTypes.includes(currentRoomType)) {
          continue;
        }
        this.gainRewardsFromAssumedBattleVictory(currentRoomType, currentFloor);
        this.allocateDiscretionaryPointsTowardGoals();

        // - assign equipment with best equipment solver
        // - update the report
      }

      dungeonExplorationManager.incrementCurrentFloor();
      dungeonExplorationManager.enterNewFloor(this.dungeonGenerationPolicy, false, {
        isDescending: true,
      });
    }
    throw new Error("not implemented");
  }

  private gainRewardsFromAssumedBattleVictory(currentRoomType: DungeonRoomType, floor: number) {
    const { dungeonExplorationManager, combatantManager } = this.party;
    const floorMonsterTypePalette = dungeonExplorationManager.getCurrentFloorPalette();
    const floorBossOption = dungeonExplorationManager.getCurrentFloorBoss();

    const monsterTypesInRoom = this.dungeonGenerationPolicy.generateRoomMonsterTypes(
      floorMonsterTypePalette,
      floorBossOption,
      currentRoomType
    );
    const { equipment } = this.battleRewardsCalculator.generateVictoryLoot(
      floor,
      monsterTypesInRoom
    );
    this.party.currentRoom.inventory.insertItems(equipment);
    const experiencePointChanges = this.battleRewardsCalculator.generateExperiencePoints(
      combatantManager.getPartyMemberCombatants(),
      monsterTypesInRoom.map((monsterType) => {
        return { monsterType, level: floor };
      })
    );
    combatantManager.applyExperiencePointChanges(experiencePointChanges);
    this.battleRewardsCalculator.awardLevelups(combatantManager);

    for (const character of combatantManager.getPartyMemberCharacters()) {
      const { classProgressionProperties } = character.getCombatantProperties();
      const supportClassOption = classProgressionProperties.getSupportClassOption();
      const mainClassLevel = classProgressionProperties.getMainClass().level;
      if (supportClassOption !== null) {
        while (
          supportClassOption.level < ClassProgressionProperties.maxSupportClassLevel(mainClassLevel)
        ) {
          classProgressionProperties.incrementSupportClassLevel(supportClassOption.combatantClass);
        }
      }
    }
  }

  private allocateDiscretionaryPointsTowardGoals() {
    const { dungeonExplorationManager, combatantManager } = this.party;
    const currentFloor = dungeonExplorationManager.getCurrentFloor();
    this.characterProfilesById.entries().forEach(([characterId, characterProfile]) => {
      const combatant = combatantManager.requireCombatantById(characterId);
      const { goalPerformanceChecker, allocationIntensity } = characterProfile;
      const attributeSolver = new BestImprovementAttributeAllocationSolver(
        combatant,
        () => goalPerformanceChecker.checkPerformance(combatant, currentFloor),
        goalPerformanceChecker.allocatableAttributes,
        allocationIntensity
      );
      attributeSolver.allocateDiscretionaryAttributesTowardsGoal();
    });
  }
}
