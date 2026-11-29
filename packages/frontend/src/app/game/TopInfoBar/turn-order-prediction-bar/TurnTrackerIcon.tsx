import HoverableTooltipWrapper from "@speed-dungeon/ui/atoms/HoverableTooltipWrapper";
import { useClientApplication } from "@/hooks/create-client-application-context";
import { getCombatantUiIdentifierIcon } from "@/utils/get-combatant-class-icon";
import { ActionUserType, BattleTimelineForecastEntry, invariant } from "@speed-dungeon/common";
import { observer } from "mobx-react-lite";
import React, { useState } from "react";

const SHOWN_CLASSES = "mr-2 last:mr-0";

export const TurnOrderTrackerIcon = observer(
  ({ entry }: { entry: BattleTimelineForecastEntry }) => {
    const clientApplication = useClientApplication();
    const { gameContext } = clientApplication;
    const party = gameContext.requireParty();

    const [preRemovalClassesState, _setPreRemovalClassesState] = useState(SHOWN_CLASSES);
    const [transitionStyle, _setTransitionStyle] = useState({ transition: "width 1s" });

    const taggedTrackedEntityId = entry.taggedActionUserId;
    invariant(taggedTrackedEntityId.type === ActionUserType.Combatant);

    const { combatantManager } = party;

    const combatant = combatantManager.requireCombatantById(taggedTrackedEntityId.combatantId);

    const combatantIsCharacter =
      taggedTrackedEntityId.type === ActionUserType.Combatant &&
      combatant.combatantProperties.controlledBy.isPlayerControlled();

    const combatantIsPlayerPet =
      taggedTrackedEntityId.type === ActionUserType.Combatant &&
      combatant.combatantProperties.controlledBy.wasSummoned() &&
      combatantManager
        .getPartyMemberPets()
        .map((pet) => pet.entityProperties.id)
        .includes(combatant.getEntityId());

    const conditionalClasses = combatantIsCharacter
      ? "bg-emerald-900"
      : combatantIsPlayerPet
        ? "bg-slate-500"
        : "bg-amber-900";

    let combatantOption;

    const name: string = (() => {
      const combatant = party.combatantManager.requireCombatantById(
        taggedTrackedEntityId.combatantId
      );
      combatantOption = combatant;
      return combatant.entityProperties.name.slice(0, 2).toUpperCase();
    })();

    function handleClick() {
      //
    }

    const combatantUiIdentifierIcon = getCombatantUiIdentifierIcon(party, combatantOption);

    return (
      <button
        className={`border border-slate-400 h-10 w-10 ${conditionalClasses} mr-2 last:mr-0 ${preRemovalClassesState}`}
        style={transitionStyle}
        onClick={handleClick}
      >
        <HoverableTooltipWrapper tooltipText={entry.timeOfTurn} extraStyles="h-full w-full">
          <div className="h-full w-full rounded-full bg-slate-600 border border-slate-400 flex items-center justify-center">
            <span className="h-full w-full">{combatantUiIdentifierIcon}</span>
          </div>
        </HoverableTooltipWrapper>
      </button>
    );
  }
);
