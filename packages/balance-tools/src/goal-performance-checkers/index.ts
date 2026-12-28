import type { AttributePointAssignableAttributes, Combatant } from "@speed-dungeon/common";
import { SimulatedRunCharacterProfile } from "../simulated-dungeon-runs/simulated-run-characters";

export enum GoalPerformanceCheckerType {
  TotalAccuracy,
  SampledDamageOnTargetDummy,
  WornArmorClass,
}

export interface GoalPerformance {
  score: number;
  isWearingPreferredEquipment: boolean;
}

export abstract class GoalPerformanceChecker {
  constructor(readonly simulatedRunCharacterProfile: SimulatedRunCharacterProfile) {}

  protected isWearingPreferredEquipment(combatant: Combatant) {
    return this.simulatedRunCharacterProfile.isWearingPreferredHoldables(combatant);
  }

  abstract checkPerformance(combatant: Combatant, partyCurrentFloor: number): GoalPerformance;
}
