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
    // one with support class and one without to get a measurement in between having and
    // not having a support class
    measuredBuilds: [
      {
        mainClass: CombatantClass.Warrior,
        supportClass: null,
        weaponSpecialty: CharacterWeaponSpecialty.Shields,
      },
      {
        mainClass: CombatantClass.Mage,
        supportClass: CombatantClass.Rogue,
        weaponSpecialty: CharacterWeaponSpecialty.TwoHandedMelee,
      },
    ],
  }).compute();

  const averageTotalMonsterEvasionByFloor = new MonsterTotalEvasionBalanceStep({
    allocationPercentage: DESIGNED_ACC_INVESTMENT_PERCENTAGE,
    hitChance: DESIGNED_HIT_CHANCE_FOR_AVERAGE_CHARACTER,
  }).compute(availableAccuracy);
}
