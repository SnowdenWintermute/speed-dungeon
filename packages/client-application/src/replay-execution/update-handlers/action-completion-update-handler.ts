import { ActionCompletionUpdateCommand, ThreatChanges } from "@speed-dungeon/common";
import { ClientApplication } from "@/client-application";
import { ReplayStepExecution } from "../replay-step-execution";
import { handleThreatChangesUpdate } from "./activated-triggers-update-handler/threat-changes";

export async function actionCompletionGameUpdateHandler(
  clientApplication: ClientApplication,
  update: ReplayStepExecution<ActionCompletionUpdateCommand>
) {
  const { combatantFocus } = clientApplication;
  const { game, party } = combatantFocus.requireFocusedCharacterContext();
  const battleOption = party.getBattleOption(game);
  const { command } = update;

  if (battleOption) {
    const { threatChanges } = command;
    const deserializedThreatChangesOption = threatChanges
      ? ThreatChanges.fromSerialized(threatChanges)
      : undefined;
    if (deserializedThreatChangesOption) {
      deserializedThreatChangesOption.applyToGame(party);
    }
  }

  if (command.turnEndedByActionUserId !== undefined) {
    party.getActionUserById(command.turnEndedByActionUserId)?.handleTurnEnded();
  }

  if (update.command.unlockInput) {
    party.inputLock.unlockInput();
  }

  handleThreatChangesUpdate(clientApplication, update.command);
}
