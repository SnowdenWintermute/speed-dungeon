import { Combatant, MapUtils, TargetDummyFactory, TargetDummyOptions } from "@speed-dungeon/common";
import { CombatantAttributesMemo } from "../analysis-subjects/combatant-attributes-memo.ts";

export class TargetDummyCache {
  private targetDummyFactory: TargetDummyFactory;
  private targetDummiesByFloor = new Map<number, Combatant>();

  constructor(options: TargetDummyOptions) {
    this.targetDummyFactory = new TargetDummyFactory(options);
  }

  requireForFloor(floor: number) {
    return MapUtils.getOrCreate(this.targetDummiesByFloor, floor, () => {
      const targetDummy = this.targetDummyFactory.createOnFloor(floor);
      new CombatantAttributesMemo(targetDummy).holdIndefinitely();
      return targetDummy;
    });
  }
}
