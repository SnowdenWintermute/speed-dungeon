import HoverableTooltipWrapper from "@speed-dungeon/ui/atoms/HoverableTooltipWrapper";
import { ACTION_ENTITY_ICONS } from "@/app/icons";
import { useClientApplication } from "@/hooks/create-client-application-context";
import { observer } from "mobx-react-lite";
import React, { useState } from "react";
import { ActionUserType, BattleTimelineForecastEntry, invariant } from "@speed-dungeon/common";

const SHOWN_CLASSES = "mr-2 last:mr-0";

export const ActionEntityTurnOrderTrackerIcon = observer(
  ({ entry }: { entry: BattleTimelineForecastEntry }) => {
    const clientApplication = useClientApplication();
    const { gameContext } = clientApplication;
    const party = gameContext.requireParty();

    const [preRemovalClassesState, _setPreRemovalClassesState] = useState(SHOWN_CLASSES);
    const [transitionStyle, _setTransitionStyle] = useState({ transition: "width 1s" });

    const taggedTrackedEntityId = entry.taggedActionUserId;

    invariant(taggedTrackedEntityId.type === ActionUserType.ActionEntity);

    const conditionalClasses = "";

    let icon = (
      <div className="h-full w-full rounded-full bg-slate-600 border border-slate-400 flex items-center justify-center">
        <span className="h-full w-full">
          <div>{taggedTrackedEntityId.actionEntityId.slice(0, 2).toUpperCase()}</div>;
        </span>
      </div>
    );

    const { actionEntityManager } = party;
    const actionEnityResult = actionEntityManager.getActionEntityOption(
      taggedTrackedEntityId.actionEntityId
    );

    if (actionEnityResult !== undefined) {
      const iconGetterOption = ACTION_ENTITY_ICONS[actionEnityResult.actionEntityProperties.name];
      if (iconGetterOption !== null) {
        icon = (
          <div className="p-1 filter brightness-125 contrast-50">{iconGetterOption("h-full")}</div>
        );
      }
    }

    return (
      <button
        className={`border border-slate-400 h-10 w-10 ${conditionalClasses} mr-2 last:mr-0 ${preRemovalClassesState}`}
        style={transitionStyle}
      >
        <HoverableTooltipWrapper tooltipText={entry.timeOfTurn} extraStyles="h-full w-full">
          {icon}
        </HoverableTooltipWrapper>
      </button>
    );
  }
);
