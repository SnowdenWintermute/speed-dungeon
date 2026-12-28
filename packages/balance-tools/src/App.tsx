import { observer } from "mobx-react-lite";
import { UiProvider } from "@speed-dungeon/ui/ui-context";
import { ZIndexLayers } from "./z-index-layers.ts";

const UI_LAYERS = { dropdown: ZIndexLayers.Dropdown, tooltip: ZIndexLayers.Tooltip };

export const App = observer(() => {
  return (
    <UiProvider layers={UI_LAYERS}>
      <main className="min-h-screen bg-theme-sunken text-theme-emphasis p-8">
        <h1 className="text-2xl mb-4">Speed Dungeon Balance</h1>
      </main>
    </UiProvider>
  );
});
