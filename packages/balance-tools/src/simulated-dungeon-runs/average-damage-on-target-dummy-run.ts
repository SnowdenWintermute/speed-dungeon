import { BattleRewardsCalculator, DEEPEST_FLOOR, DungeonRoomType } from "@speed-dungeon/common";
import { SimulatedDungeonRun } from "./index.ts";

interface Report {
  placeholder: string;
}

export class AverageDamageOnTargetDummySimulatedDungeonRun extends SimulatedDungeonRun<Report> {
  simulateRun(): Report {
    const { dungeonExplorationManager, combatantManager } = this.party;

    // generate the unexplored room types for floor 1
    dungeonExplorationManager.enterNewFloor(this.dungeonGenerationPolicy, false, {
      isDescending: false,
    });

    for (
      let currentFloor = dungeonExplorationManager.getCurrentFloor();
      currentFloor <= DEEPEST_FLOOR;
      currentFloor += 1
    ) {
      let unexploredRoomsRemain = dungeonExplorationManager.unexploredRoomsExistOnCurrentFloor();
      const { boss: floorBossOption, palette: floorMonsterTypePalette } =
        this.dungeonGenerationPolicy.generateFloorMonsterTypePalette(currentFloor);

      while (unexploredRoomsRemain) {
        // for each room on each floor
        // - if not a monster room, continue
        const currentRoomType = dungeonExplorationManager.popNextUnexploredRoomType();
        const monsterRoomTypes = [DungeonRoomType.MonsterLair, DungeonRoomType.BossLair];
        if (!monsterRoomTypes.includes(currentRoomType)) {
          continue;
        }
        // - create loot and award experience as though the party won a battle
        const monsterTypesInRoom = this.dungeonGenerationPolicy.generateRoomMonsterTypes(
          floorMonsterTypePalette,
          floorBossOption,
          currentRoomType
        );
        const { equipment } = this.battleRewardsCalculator.generateVictoryLoot(
          currentFloor,
          monsterTypesInRoom
        );
        this.party.currentRoom.inventory.insertItems(equipment);
        const experiencePointChanges = this.battleRewardsCalculator.generateExperiencePoints(
          combatantManager.getPartyMemberCombatants(),
          monsterTypesInRoom.map((monsterType) => {
            return { monsterType, level: currentFloor };
          })
        );
        combatantManager.applyExperiencePointChanges(experiencePointChanges);
        this.battleRewardsCalculator.awardLevelups(combatantManager);
        // - if character have discretionary attributes, allocate them toward their goals
        // - assign equipment with best equipment solver
        // - update the report

        unexploredRoomsRemain = dungeonExplorationManager.unexploredRoomsExistOnCurrentFloor();
      }

      dungeonExplorationManager.enterNewFloor(this.dungeonGenerationPolicy, false, {
        isDescending: true,
      });
    }
    throw new Error("not implemented");
  }
}
