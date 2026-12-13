import { CombatantClass } from "@speed-dungeon/common";
import { PlayerCharacterTotalAvailableAccuracyBalanceStep } from "./steps/player-character-total-available-accuracy.ts";
import { CharacterWeaponSpecialty } from "../analysis-subjects/character-weapon-specialty.ts";
import { MonsterTotalEvasionBalanceStep } from "./steps/monster-total-evasion.ts";
import {
  DESIGNED_ACC_INVESTMENT_PERCENTAGE,
  DESIGNED_HIT_CHANCE_FOR_AVERAGE_CHARACTER,
} from "../tuning-consts.ts";

export function balancePipeline() {
  const availableAccuracy = new PlayerCharacterTotalAvailableAccuracyBalanceStep({
    measuredBuilds: [
      {
        mainClass: CombatantClass.Warrior,
        supportClass: CombatantClass.Rogue,
        weaponSpecialty: CharacterWeaponSpecialty.Shields,
      },
    ],
  }).compute();

  const averageTotalMonsterEvasionByFloor = new MonsterTotalEvasionBalanceStep({
    allocationPercentage: DESIGNED_ACC_INVESTMENT_PERCENTAGE,
    hitChance: DESIGNED_HIT_CHANCE_FOR_AVERAGE_CHARACTER,
  }).compute(availableAccuracy);
}
