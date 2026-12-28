import type { AttributePointAssignableAttributes, Combatant } from "@speed-dungeon/common";

export enum GoalPerformanceCheckerType {
  TotalAccuracy,
  SampledDamageOnTargetDummy,
  WornArmorClass,
}

export interface GoalPerformance {
  score: number;
  isWearingPreferredEquipment: boolean;
}

export interface GoalPerformanceChecker {
  /** the only points worth spending on this goal, so a character never allocates away from it */
  readonly allocatableAttributes: AttributePointAssignableAttributes[];
  checkPerformance(combatant: Combatant, partyCurrentFloor: number): GoalPerformance;
}
