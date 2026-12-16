import { FloorNumber } from "@speed-dungeon/common";
import { BalancingStepName } from "../step-names.ts";
import type { BalancingStep } from "../balance-pipeline-step.ts";
import type { CharacterBuildSpecification } from "../../analysis-subjects/analysis-character-specification.ts";

export interface AverageAvailableAccuracyOnFloor {
  inherent: number;
  allocatable: number;
}

export type PlayerCharacterTotalAvailableAccuracyByFloor = Record<
  FloorNumber,
  AverageAvailableAccuracyOnFloor
>;

// measure characters that don't have excessively high inherent accuracy
// (rogues). always use MAX_PARTY_SIZE to balance the game around a full party.
interface AvailableAccuracyDesignTargets {
  measuredBuilds: CharacterBuildSpecification[];
}

export class PlayerCharacterTotalAvailableAccuracyBalanceStep implements BalancingStep<
  AvailableAccuracyDesignTargets,
  void,
  PlayerCharacterTotalAvailableAccuracyByFloor
> {
  constructor(readonly designTargets: AvailableAccuracyDesignTargets) {}
  readonly name = BalancingStepName.PlayerCharacterTotalAvailableAccuracy;

  compute(): PlayerCharacterTotalAvailableAccuracyByFloor {
    // from declared game constants we know
    // - tec to accuracy ratio
    // simulate dungeon runs to determine
    // - average available loot on each floor and the tec/accuracy it provides on average
    // - how much inherent tec/acc a player character has per character level
    // - the average level a character will be on each floor
    // - the available allocatable attribute points a character has access to on each floor
    throw new Error("Method not implemented.");
  }
}
