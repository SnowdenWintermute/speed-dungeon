import React from "react";
import { TurnOrderTrackerIcon } from "./TurnTrackerIcon";
import { ConditionTurnTrackerAggregation } from "./ConditionTurnTrackerAggregation";
import ClockIcon from "../../../../../public/img/game-ui-icons/clock-icon.svg";
import HoverableTooltipWrapper from "@speed-dungeon/ui/atoms/HoverableTooltipWrapper";
import { ActionEntityTurnOrderTrackerIcon } from "./ActionEntityTurnOrderIcon";
import { observer } from "mobx-react-lite";
import {
  ActionUserType,
  BattleTimelineForecast,
  BattleTimelineForecaster,
} from "@speed-dungeon/common";

interface Props {
  forecast: BattleTimelineForecast;
}

export const TurnOrderPredictionBar = observer(({ forecast }: Props) => {
  const groupedEntries = BattleTimelineForecaster.groupEntries(forecast);

  return (
    <div className="flex h-full items-center">
      <HoverableTooltipWrapper tooltipText="Predicted turn order">
        <div className="h-8 py-1 mr-2 flex items-center">
          <ClockIcon className="fill-slate-400 h-full" />
        </div>
      </HoverableTooltipWrapper>
      {groupedEntries.map((entry, i) => {
        if (Array.isArray(entry)) {
          return <ConditionTurnTrackerAggregation key={i} entries={entry} />;
        } else if (entry.taggedActionUserId.type === ActionUserType.ActionEntity) {
          return (
            <ActionEntityTurnOrderTrackerIcon
              key={entry.taggedActionUserId.actionEntityId + entry.identifier.index + i}
              entry={entry}
            />
          );
        } else {
          return (
            <TurnOrderTrackerIcon
              key={entry.taggedActionUserId.combatantId + entry.identifier.index + i}
              entry={entry}
            />
          );
        }
      })}
    </div>
  );
});
