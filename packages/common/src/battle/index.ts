import { makeAutoObservable } from "mobx";
import { AdventuringParty } from "../adventuring-party/index.js";
import { SpeedDungeonGame } from "../game/index.js";
import {
  ActionIntentAndUser,
  Consumable,
  Equipment,
  FriendOrFoe,
  PartyFateType,
  RandomNumberGenerator,
} from "../index.js";
import { CombatantId, EntityId } from "../aliases.js";
import { ReactiveNode, Serializable, SerializedOf } from "../serialization/index.js";
import { PartyWipes } from "../types.js";
import { BattleTimeline } from "./battle-timeline.js";
import { BattleRewardsCalculator } from "./battle-rewards-calculator.js";

export class Battle implements Serializable, ReactiveNode {
  constructor(
    public readonly id: EntityId,
    public readonly game: SpeedDungeonGame,
    public readonly party: AdventuringParty,
    public readonly timeline: BattleTimeline
  ) {}

  makeObservable(): void {
    makeAutoObservable(this);
    this.timeline.makeObservable();
  }

  toSerialized() {
    return {
      id: this.id,
      timeline: this.timeline.toSerialized(),
    };
  }

  static fromSerialized(
    serialized: SerializedOf<Battle>,
    game: SpeedDungeonGame,
    party: AdventuringParty
  ) {
    const timeline = BattleTimeline.fromSerialized(serialized.timeline, party);
    const result = new Battle(serialized.id, game, party, timeline);
    return result;
  }

  // for initializing on server side creation
  initializeOnCreation(initiativeRng: RandomNumberGenerator) {
    this.party.combatantManager.refillAllCombatantActionPoints();
    this.timeline.applyChanges(this.timeline.computeReconciliation(initiativeRng));
  }

  static invertAllyAndOpponentIds(
    idsByDisposition: Record<FriendOrFoe, EntityId[]>
  ): Record<FriendOrFoe, EntityId[]> {
    return {
      [FriendOrFoe.Hostile]: idsByDisposition[FriendOrFoe.Friendly],
      [FriendOrFoe.Friendly]: idsByDisposition[FriendOrFoe.Hostile],
      [FriendOrFoe.Neutral]: idsByDisposition[FriendOrFoe.Neutral],
    };
  }

  reviveCharactersOnPartyVictory() {
    const revivedCharacterIds: CombatantId[] = [];
    const { combatantManager } = this.party;
    const partyMembers = combatantManager.getPartyMemberCombatants();
    for (const combatant of partyMembers) {
      const { combatantProperties } = combatant;
      if (combatantProperties.isDead()) {
        combatantProperties.resources.changeHitPoints(1);
        revivedCharacterIds.push(combatant.getEntityId());
      }
    }

    return revivedCharacterIds;
  }

  resolveBattle(battleRewardsCalculator: BattleRewardsCalculator, partyWipes: PartyWipes) {
    let conclusion: BattleConclusion;
    let loot: { equipment: Equipment[]; consumables: Consumable[] } = {
      equipment: [],
      consumables: [],
    };
    let experiencePointChanges: Record<CombatantId, number> = {};
    let removedConditionIds: {
      conditionId: EntityId;
      fromCombatantId: CombatantId;
    }[] = [];
    let levelUps: Record<EntityId, number> = {};
    let revivedCharacterIds: CombatantId[] = [];
    const branchingActionsResult: ActionIntentAndUser[] = [];

    if (partyWipes.alliesDefeated) {
      conclusion = BattleConclusion.Defeat;
      this.party.fate = { type: PartyFateType.Wipe, timestamp: Date.now() };
      this.game.battles.delete(this.id);
      this.party.setBattleId(null);
    } else {
      conclusion = BattleConclusion.Victory;
      const victory = this.handleBattleVictory(battleRewardsCalculator);
      loot = victory.loot;
      experiencePointChanges = victory.experiencePointChanges;
      levelUps = victory.levelUps;
      revivedCharacterIds = victory.revivedCharacterIds;
      removedConditionIds = victory.removedConditionIds;
      branchingActionsResult.push(...victory.branchingActions);
    }

    const actionEntitiesRemoved =
      this.party.actionEntityManager.unregisterActionEntitiesOnBattleEndOrNewRoom();

    return {
      conclusion,
      loot,
      experiencePointChanges,
      removedConditionIds,
      revivedCharacterIds,
      branchingActions: branchingActionsResult,
      actionEntitiesRemoved,
      levelUps,
      timestamp: Date.now(),
    };
  }

  private handleBattleVictory(battleRewardsCalculator: BattleRewardsCalculator): {
    loot: { equipment: Equipment[]; consumables: Consumable[] };
    experiencePointChanges: Record<CombatantId, number>;
    levelUps: Record<EntityId, number>;
    revivedCharacterIds: CombatantId[];
    removedConditionIds: { conditionId: EntityId; fromCombatantId: CombatantId }[];
    branchingActions: ActionIntentAndUser[];
  } {
    const { combatantManager } = this.party;
    const defeatedCombatants = combatantManager
      .getDungeonControlledCombatants()
      .map((combatant) => {
        const properties = combatant.getCombatantProperties();

        if (properties.monsterType === null) {
          return null;
        }

        return {
          monsterType: properties.monsterType,
          level: properties.classProgressionProperties.getMainClass().level,
        };
      })
      .filter((combatant) => combatant !== null);

    const loot = battleRewardsCalculator.generateVictoryLoot(
      this.party.dungeonExplorationManager.getCurrentFloor(),
      defeatedCombatants.map(({ monsterType }) => monsterType)
    );

    const combatantsEligableToReceiveExperience = combatantManager
      .getPartyMemberCombatants()
      .filter((combatant) =>
        combatant
          .getCombatantProperties()
          .classProgressionProperties.isEligableToReceiveExperiencePoints(this.party)
      );

    const experiencePointChanges = battleRewardsCalculator.generateExperiencePoints(
      combatantsEligableToReceiveExperience,
      defeatedCombatants
    );
    this.party.inputLock.unlockInput();

    const items = [...loot.consumables, ...loot.equipment];
    this.party.currentRoom.inventory.insertItems(items);

    combatantManager.applyExperiencePointChanges(experiencePointChanges);
    const levelUps = battleRewardsCalculator.awardLevelups(combatantManager);
    // until revive spell/consumables are added, res dead characters to 1 hp
    const revivedCharacterIds = this.reviveCharactersOnPartyVictory();
    const { conditionIdsRemoved, branchingActions } =
      this.party.getBranchingActionsFromConditionsRemovedOnBattleEnd();

    const battleIdToRemoveOption = this.party.battleId;
    this.party.setBattleId(null);
    if (battleIdToRemoveOption !== null) {
      this.game.battles.delete(battleIdToRemoveOption);
    }

    return {
      loot,
      experiencePointChanges,
      levelUps,
      revivedCharacterIds,
      removedConditionIds: conditionIdsRemoved,
      branchingActions,
    };
  }
}

export enum BattleConclusion {
  Defeat,
  Victory,
}
