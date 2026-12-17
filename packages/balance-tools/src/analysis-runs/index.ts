import {
  AdventuringParty,
  DEEPEST_FLOOR,
  DungeonRoomType,
  Equipment,
  EQUIPMENT_TEMPLATE_SPECS,
  EquipmentTemplateCatalog,
  SpeedDungeonGame,
  throwIfLoopLimitReached,
} from "@speed-dungeon/common";
import { AllocationIntensity } from "./allocation-intensity.ts";
import { AnalysisRunOptions } from "./analysis-run-options.ts";
import { AnalysisPartyDriver } from "./analysis-party-driver.ts";
import { AnalysisRunReporter } from "./analysis-run-reporter.ts";
import { AnalysisAttributeSolver } from "../solvers/analysis-attribute-solver.ts";
import { BestImprovementEquipmentSolver } from "../solvers/best-improvement.ts";
import { ComparisonRollScope } from "./comparison-roll-scope.ts";

export class AnalysisRun<TCombatantReport> {
  private partyDriver: AnalysisPartyDriver;
  private equipmentTemplateCatalog: EquipmentTemplateCatalog;

  constructor(
    private game: SpeedDungeonGame,
    private party: AdventuringParty,
    private equipmentSolver: BestImprovementEquipmentSolver,
    private attributeSolvers: AnalysisAttributeSolver[],
    private comparisonRollScope: ComparisonRollScope,
    private runReporter: AnalysisRunReporter<TCombatantReport>,
    allocationIntensity: AllocationIntensity,
    options: AnalysisRunOptions
  ) {
    this.game.addParty(this.party);
    this.partyDriver = new AnalysisPartyDriver(this.game, this.party, allocationIntensity);

    this.equipmentTemplateCatalog = new EquipmentTemplateCatalog(
      EQUIPMENT_TEMPLATE_SPECS,
      options.equipmentAttributeRequirements
    );
  }

  private setAttributeRequirements(equipmentList: Equipment[]) {
    for (const equipment of equipmentList) {
      equipment.requirements = this.equipmentTemplateCatalog.getTemplate(
        equipment.equipmentBaseItemProperties
      ).requirements;
    }
  }

  /** characters are created wearing gear built from the game's own catalog, not this run's */
  private setStartingEquipmentRequirements() {
    for (const combatant of this.party.combatantManager.getPartyMemberCharacters()) {
      const { equipment } = combatant.getCombatantProperties();
      this.setAttributeRequirements(
        equipment.getAllEquippedItems({ includeUnselectedHotswapSlots: true })
      );
    }
  }

  private solveAttributes() {
    for (const attributeSolver of this.attributeSolvers) {
      attributeSolver.solve();
    }
  }

  /** returns dungeon run analysis report */
  simulateRun(toIncludedFloor: number = DEEPEST_FLOOR) {
    try {
      this.setStartingEquipmentRequirements();
      this.partyDriver.moveToNextRoom({ isDescending: false });

      let safetyCounter = 0;
      while (this.party.dungeonExplorationManager.getCurrentFloor() <= toIncludedFloor) {
        throwIfLoopLimitReached((safetyCounter += 1));

        const roomHoldsLootAuction = this.party.combatantManager.monstersArePresent();

        this.partyDriver.clearCurrentRoom();

        const equipmentDroppedThisRoom = [...this.party.currentRoom.inventory.equipment];
        this.setAttributeRequirements(equipmentDroppedThisRoom);

        this.comparisonRollScope.begin();
        if (roomHoldsLootAuction) {
          this.solveAttributes();
        }
        const { performanceByCharacter } = this.equipmentSolver.solve();

        if (roomHoldsLootAuction) {
          this.runReporter.updateReport(performanceByCharacter, equipmentDroppedThisRoom);
        }

        if (this.party.currentRoom.roomType === DungeonRoomType.Staircase) {
          if (this.party.dungeonExplorationManager.getCurrentFloor() === toIncludedFloor) {
            break;
          }
          this.partyDriver.descend();
        } else {
          this.partyDriver.moveToNextRoom({ isDescending: false });
        }
      }

      return this.runReporter.runReport;
    } finally {
      this.partyDriver.restoreWornEquipmentAttributes();
    }
  }
}
