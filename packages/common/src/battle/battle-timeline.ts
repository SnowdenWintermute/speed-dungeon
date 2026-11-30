import { makeAutoObservable } from "mobx";
import { IActionUser } from "../action-user-context/action-user.js";
import { AdventuringParty } from "../adventuring-party/index.js";
import { CombatActionName } from "../combat/combat-actions/combat-action-names.js";
import { ReactiveNode, Serializable, SerializedOf } from "../serialization/index.js";
import { RandomNumberGenerator } from "../utility-classes/randomizers.js";
import { invariant } from "../utils/index.js";
import { BattleTimelineForecast, BattleTimelineForecaster } from "./battle-timeline-forecast.js";
import { BattleTimelineTurnOrder } from "./battle-timeline-turn-order.js";
import { AnyBattleTimelineEntry } from "./timeline-entries/any-battle-timeline-entry.js";
import {
  BattleTimelineChanges,
  BattleTimelineEntryIdentifier,
  BattleTimelineEntryTiming,
  BattleTimelineEntryUpdate,
  BattleTimelineRegistration,
} from "./timeline-entries/index.js";
import { BattleTimelineEntryFactory } from "./timeline-entries/timeline-entry-factory.js";
import { COMBATANT_TURN_DELAY_POLICY } from "./turn-delay-policies/combatant-turn-delay-policy.js";
import { COMBATANT_CONDITION_TURN_DELAY_POLICY } from "./turn-delay-policies/condition-turn-delay-policy.js";
import { ITurnDelayPolicy } from "./turn-delay-policies/index.js";
import { ACTION_ENTITY_TURN_DELAY_POLICY } from "./turn-delay-policies/action-entity-turn-delay-policy.js";
import { CombatantId, EntityId } from "../aliases.js";
import { ERROR_MESSAGES } from "../errors/index.js";
import { ActionUserType } from "../action-user-context/tagged-action-user-id.js";

export class BattleTimeline implements Serializable, ReactiveNode {
  private _forecast: BattleTimelineForecast = [];

  constructor(
    private party: AdventuringParty,
    private entries: AnyBattleTimelineEntry[] = [],
    private now: number = 0,
    private _entryCurrentlyTakingTurnId?: BattleTimelineEntryIdentifier
  ) {}

  makeObservable() {
    makeAutoObservable(this);
  }

  toSerialized() {
    return {
      entries: this.entries.map((value) => value.toSerialized()),
      _entryCurrentlyTakingTurnId: this._entryCurrentlyTakingTurnId,
      now: this.now,
    };
  }

  static fromSerialized(
    serialized: SerializedOf<BattleTimeline>,
    party: AdventuringParty
  ): BattleTimeline {
    return new BattleTimeline(
      party,
      serialized.entries.map((v) => BattleTimelineEntryFactory.fromSerialized(v)),
      serialized.now,
      serialized._entryCurrentlyTakingTurnId
    );
  }

  private sort() {
    this.entries.sort((a, b) => BattleTimelineTurnOrder.compare(a, b));
  }

  requireFastestTimelineEntry() {
    const fastest = this.entries[0];
    invariant(fastest !== undefined, "no timeline entries");
    return fastest;
  }

  private getEntryOption(identifier: BattleTimelineEntryIdentifier) {
    return this.entries.find((entry) => entry.isIdentifiedBy(identifier));
  }

  // called at the start of processCombatAction()
  startTurn() {
    const fastestTimelineEntry = this.requireFastestTimelineEntry();
    this.now = fastestTimelineEntry.timeOfNextTurn;
    this._entryCurrentlyTakingTurnId = fastestTimelineEntry.identifier;
  }

  private applyUpdates(updates: BattleTimelineEntryUpdate[]) {
    for (const update of updates) {
      const entryOption = this.getEntryOption(update.identifier);
      if (entryOption !== undefined) {
        entryOption.setTiming(update.timing);
      }
    }

    this.sort();
  }

  private removeEntries(toRemove: BattleTimelineEntryIdentifier[]) {
    this.entries = this.entries.filter(
      (entry) => !toRemove.some((identifier) => entry.isIdentifiedBy(identifier))
    );
    this.sort();
  }

  applyChanges(changes: BattleTimelineChanges) {
    for (const { taggedActionUserId, timings } of changes.registrations) {
      this.entries.push(...BattleTimelineEntryFactory.createEntries(taggedActionUserId, timings));
    }
    this.removeEntries(changes.removedEntryIds);
    this.applyUpdates(changes.timingUpdates);
  }

  computeStaleEntries() {
    const staleEntryIds: BattleTimelineEntryIdentifier[] = [];
    for (const entry of this.entries) {
      if (entry.isStale(this.party)) {
        staleEntryIds.push(entry.identifier);
      }
    }

    return staleEntryIds;
  }

  computeTurnEndUpdates(actionName: CombatActionName) {
    invariant(this._entryCurrentlyTakingTurnId !== undefined, "no entry marked as taking turn");
    const updates: BattleTimelineEntryUpdate[] = [];

    const currentTurnTakerOption = this.getEntryOption(this._entryCurrentlyTakingTurnId);

    for (const entry of this.entries) {
      const turnDelayRate = entry.computeCurrentTurnDelayRate(this.party);
      if (entry === currentTurnTakerOption) {
        const timeOfNextTurn = this.now + entry.computeDelayAddedOnTurnEnd(this.party, actionName);
        updates.push({ identifier: entry.identifier, timing: { timeOfNextTurn, turnDelayRate } });
      } else {
        updates.push({
          identifier: entry.identifier,
          timing: entry.computeRescaledTiming(turnDelayRate, this.now),
        });
      }
    }
    return updates;
  }

  endCurrentTurn(updates: BattleTimelineEntryUpdate[]) {
    this.applyUpdates(updates);
    this._entryCurrentlyTakingTurnId = undefined;
  }

  get turnInProgress() {
    return this._entryCurrentlyTakingTurnId !== undefined;
  }

  private computeEntryTimingsOnRegistered<ActionUser extends IActionUser>(
    policy: ITurnDelayPolicy<ActionUser>,
    actionUser: ActionUser,
    rng: RandomNumberGenerator
  ): BattleTimelineEntryTiming[] {
    const entryCount = policy.computeBattleTimelineEntryCount(actionUser);
    if (entryCount === 0) {
      return [];
    }
    const turnDelayRate = policy.computeBaseTurnDelay(actionUser);
    const timings: BattleTimelineEntryTiming[] = [];
    for (let index = 0; index < entryCount; index += 1) {
      const timeOfNextTurn = this.now + policy.computeDelayOnRegistered(actionUser, index, rng);
      timings.push({ timeOfNextTurn, turnDelayRate });
    }
    return timings;
  }

  private computeRegistration<ActionUser extends IActionUser>(
    policy: ITurnDelayPolicy<ActionUser>,
    actionUser: ActionUser,
    rng: RandomNumberGenerator
  ): BattleTimelineRegistration {
    return {
      taggedActionUserId: actionUser.getTaggedId(),
      timings: this.computeEntryTimingsOnRegistered(policy, actionUser, rng),
    };
  }

  computeReconciliation(initiativeRng: RandomNumberGenerator): BattleTimelineChanges {
    return {
      registrations: this.computeMissingRegistrations(initiativeRng),
      removedEntryIds: this.computeStaleEntries(),
      timingUpdates: [],
    };
  }

  private computeMissingRegistrations(initiativeRng: RandomNumberGenerator) {
    const registeredIds = new Set(this.entries.map((entry) => entry.actionUserId));
    const registrations: BattleTimelineRegistration[] = [];
    for (const combatant of this.party.combatantManager.iterateAllCombatants()) {
      if (combatant.combatantProperties.isDead()) {
        continue;
      }

      registrations.push(
        this.computeMissingRegistration(
          COMBATANT_TURN_DELAY_POLICY,
          combatant,
          registeredIds,
          initiativeRng
        )
      );

      for (const condition of combatant.combatantProperties.conditionManager.getConditions()) {
        registrations.push(
          this.computeMissingRegistration(
            COMBATANT_CONDITION_TURN_DELAY_POLICY,
            condition,
            registeredIds,
            initiativeRng
          )
        );
      }
    }

    for (const [_, actionEntity] of this.party.actionEntityManager.getActionEntities()) {
      registrations.push(
        this.computeMissingRegistration(
          ACTION_ENTITY_TURN_DELAY_POLICY,
          actionEntity,
          registeredIds,
          initiativeRng
        )
      );
    }
    return registrations.filter((registration) => registration.timings.length > 0);
  }

  private computeMissingRegistration<ActionUser extends IActionUser>(
    policy: ITurnDelayPolicy<ActionUser>,
    actionUser: ActionUser,
    registeredIds: Set<EntityId>,
    rng: RandomNumberGenerator
  ): BattleTimelineRegistration {
    if (registeredIds.has(actionUser.getEntityId())) {
      return { taggedActionUserId: actionUser.getTaggedId(), timings: [] };
    }
    return this.computeRegistration(policy, actionUser, rng);
  }

  refreshForecast() {
    this._forecast = BattleTimelineForecaster.forecast(this.entries, this.party);
  }

  get forecast() {
    return this._forecast;
  }

  requireActionUserIdFirstInTurnOrder(entityId: EntityId) {
    const fastest = this.requireFastestTimelineEntry();
    if (fastest.actionUserId !== entityId) {
      throw new Error(ERROR_MESSAGES.COMBATANT.NOT_ACTIVE);
    }
  }

  requireEntryCurrentlyTakingTurnId() {
    invariant(this._entryCurrentlyTakingTurnId !== undefined);
    return this._entryCurrentlyTakingTurnId;
  }

  fastestActionUserIsPlayerControlled() {
    const fastest = this.requireFastestTimelineEntry();
    if (
      fastest.taggedActionUserId.type === ActionUserType.Combatant &&
      this.party.combatantManager
        .getCombatantOption(fastest.taggedActionUserId.combatantId)
        ?.combatantProperties.controlledBy.isPlayerControlled()
    ) {
      return true;
    }
    return false;
  }

  combatantIsFirstInTurnOrder(combatantId: CombatantId) {
    const { taggedActionUserId } = this.requireFastestTimelineEntry();
    return (
      taggedActionUserId.type === ActionUserType.Combatant &&
      taggedActionUserId.combatantId === combatantId
    );
  }
}
