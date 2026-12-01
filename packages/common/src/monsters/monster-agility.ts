import { FloorNumber } from "../aliases.js";
import { DEEPEST_FLOOR } from "../app-consts";
import { AGILITY_TO_EVASION_RATIO } from "../combatants/attributes/derived-attribute-ratios.js";
import { invariant } from "../utils/index.js";
import { MONSTER_EVASION_BY_FLOOR } from "./monster-evasion.generated.js";

function computeMonsterAgilityByFloor() {
  const result: Record<FloorNumber, number> = {};
  for (let floor = 1; floor <= DEEPEST_FLOOR; floor += 1) {
    const evasionOnFloor = MONSTER_EVASION_BY_FLOOR[floor];
    invariant(
      evasionOnFloor !== undefined,
      `generated monster evasion data not found for floor ${floor}`
    );
    result[floor] = Math.round(evasionOnFloor / AGILITY_TO_EVASION_RATIO);
  }
}

export const MONSTER_AGILITY_BY_FLOOR = computeMonsterAgilityByFloor();
