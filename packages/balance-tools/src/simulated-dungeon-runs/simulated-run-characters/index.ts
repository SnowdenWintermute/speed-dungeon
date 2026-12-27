import { CombatantClass, EntityName } from "@speed-dungeon/common";
import { GoalPerformanceChecker } from "../../goal-performance-checkers/index.ts";

export interface SimulatedRunCharacterProfile {
  name: EntityName;
  goalPerformanceChecker: GoalPerformanceChecker;
  mainClass: CombatantClass;
  supportClassOption: CombatantClass;
}
