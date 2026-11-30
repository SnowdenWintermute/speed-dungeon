import { ACTION_ENTITY_ACTION_INTENT_GETTERS, ActionEntity } from "../../action-entities/index.js";
import { TaggedActionEntityActionUserEntityId } from "../../action-user-context/tagged-action-user-id.js";
import { AdventuringParty } from "../../adventuring-party/index.js";
import { SpeedDungeonGame } from "../../game/index.js";
import { RandomNumberGenerationPolicy } from "../../utility-classes/random-number-generation-policy.js";
import { BattleTimelineEntry } from "./index.js";

export class ActionEntityBattleTimelineEntry extends BattleTimelineEntry<
  TaggedActionEntityActionUserEntityId,
  ActionEntity
> {
  get actionUserId() {
    return this.taggedActionUserId.actionEntityId;
  }

  protected requireActionUser(party: AdventuringParty) {
    return party.actionEntityManager.requireActionEntityById(
      this.taggedActionUserId.actionEntityId
    );
  }

  isStale(party: AdventuringParty) {
    const { actionEntityManager } = party;
    const entityOption = actionEntityManager.getActionEntityOption(
      this.taggedActionUserId.actionEntityId
    );
    return entityOption === undefined;
  }

  getNextActionIntentOptionAndUser(
    game: SpeedDungeonGame,
    party: AdventuringParty,
    randomNumberGenerationPolicy: RandomNumberGenerationPolicy
  ) {
    const actionEntityId = this.actionUserId;

    const { actionEntityManager } = party;
    const actionEntityResult = actionEntityManager.requireActionEntityById(actionEntityId);

    const actionIntentGetterOption =
      ACTION_ENTITY_ACTION_INTENT_GETTERS[actionEntityResult.actionEntityProperties.name];

    if (actionIntentGetterOption === undefined) {
      throw new Error(
        "expected an action entity with a turn tracker to have an actionIntentGetterOption"
      );
    }

    const actionExecutionIntent = actionIntentGetterOption();

    return {
      actionExecutionIntent,
      user: actionEntityResult,
    };
  }
}
