import type { Combatant } from "@speed-dungeon/common";
import { SimulatedRunCharacterProfile } from "../simulated-dungeon-runs/simulated-run-characters/index.ts";

export enum GoalPerformanceCheckerType {
  TotalAccuracy,
  SampledDamageOnTargetDummy,
  WornArmorClass,
}

export interface GoalPerformance {
  score: number;
  isWearingPreferredEquipment: boolean;
}

export class GoalPerformanceChecker {
  constructor(
    public checkPerformance: (
      combatant: Combatant,
      simulatedRunCharacterProfile: SimulatedRunCharacterProfile,
      partyCurrentFloor: number
    ) => GoalPerformance
  ) {}
}
