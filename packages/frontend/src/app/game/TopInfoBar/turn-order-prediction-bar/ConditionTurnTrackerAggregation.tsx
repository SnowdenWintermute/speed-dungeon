import { ActionUserType, BattleTimelineForecastEntry, invariant } from "@speed-dungeon/common";
import React from "react";
import HoverableTooltipWrapper from "@speed-dungeon/ui/atoms/HoverableTooltipWrapper";
import { CONDITION_INDICATOR_ICONS } from "@/app/icons";
import { observer } from "mobx-react-lite";
import { useClientApplication } from "@/hooks/create-client-application-context";

export const ConditionTurnTrackerAggregation = observer(
  ({ entries }: { entries: BattleTimelineForecastEntry[] }) => {
    const clientApplication = useClientApplication();
    const { gameContext } = clientApplication;
    const party = gameContext.requireParty();

    return (
      <div
        className={`border border-slate-400 h-10 w-4 mr-2 last:mr-0 flex flex-col justify-center p-[2px]`}
      >
        {entries.map((entry, i) => {
          try {
            const { taggedActionUserId } = entry;
            invariant(taggedActionUserId.type === ActionUserType.Condition);
            const condition = party.combatantManager.requireConditionOnCombatant(
              taggedActionUserId.combatantId,
              taggedActionUserId.conditionId
            );

            const reactRenderKey = taggedActionUserId.conditionId + entry.identifier.index + i;

            return (
              <button className="" key={reactRenderKey}>
                <HoverableTooltipWrapper tooltipText={entry.timeOfTurn} extraStyles="h-full w-full">
                  {CONDITION_INDICATOR_ICONS[condition.name]}{" "}
                </HoverableTooltipWrapper>
              </button>
            );
          } catch {
            return (
              <div key={i} className="invisible">
                this should only show for a short time before the entry is removed in the update
                step, but we need to not remove it yet since we're going to add delay to it for its
                turn, otherwise it will add delay to the next actor's scheduler
              </div>
            );
          }
        })}
      </div>
    );
  }
);
