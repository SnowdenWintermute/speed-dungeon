import { AdventuringParty, EntityId } from "@speed-dungeon/common";
import { SimulatedRunCharacterProfile } from "./simulated-run-characters/index.ts";

export interface SimulatedDungeonRunReporter<TRunReport> {
  updateAfterBattleRewards(
    party: AdventuringParty,
    characterProfiles: Map<EntityId, SimulatedRunCharacterProfile>
  ): void;
  updateAfterAllocations(
    party: AdventuringParty,
    characterProfiles: Map<EntityId, SimulatedRunCharacterProfile>
  ): void;
  assembleReport(): TRunReport;
}
