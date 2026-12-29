import {
  DESIGNED_ACCURACY_ALLOCATION_PERCENTAGE,
  DESIGNED_HIT_CHANCE_FOR_AVERAGE_CHARACTER,
} from "../tuning-consts.ts";
import { MonsterEvasionBalanceStep } from "./steps/monster-evasion/index.ts";

export function balancePipeline() {
  const __PLACEHOLDER = new MonsterEvasionBalanceStep({
    accuracyAllocationPercentage: DESIGNED_ACCURACY_ALLOCATION_PERCENTAGE,
    hitChance: DESIGNED_HIT_CHANCE_FOR_AVERAGE_CHARACTER,
  }).compute();
}
