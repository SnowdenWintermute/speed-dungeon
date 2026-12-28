import { AdventuringParty } from "@speed-dungeon/common";

export abstract class SimulatedDungeonRunReporter<TRunReport> {
  abstract updateAfterBattleRewards(party: AdventuringParty): void;
  abstract updateAfterAllocations(party: AdventuringParty): void;
  abstract assembleReport(): TRunReport;
}
