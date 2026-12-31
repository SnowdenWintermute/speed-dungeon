import {
  NormalizedPercentage,
  Combatant,
  CombatActionName,
  CombatantEquipment,
  getTooltipOffensiveSpec,
  COMBAT_ACTIONS,
  invariant,
  MIN_HIT_CHANCE,
  ActionAccuracyType,
} from "@speed-dungeon/common";

// claude's
export class ActionEstimatedDamageCalculator {
  constructor(
    private monsterDefenses: {
      evasion: number;
      physicalDamageReduction: NormalizedPercentage;
    }
  ) {}

  predictAttack(combatant: Combatant) {
    if (CombatantEquipment.isWearingUsableTwoHandedRangedWeapon(combatant)) {
      return this.getMedian(combatant, CombatActionName.AttackRangedMainhand);
    }

    const mainHand = this.getMedian(combatant, CombatActionName.AttackMeleeMainhand);
    const attacksOnce =
      CombatantEquipment.isWearingUsableShield(combatant) ||
      CombatantEquipment.isWearingUsableTwoHandedMeleeWeapon(combatant);
    if (attacksOnce) {
      return mainHand;
    }
    return mainHand + this.getMedian(combatant, CombatActionName.AttackMeleeOffhand);
  }

  predictIceBolt(combatant: Combatant) {
    return this.getMedian(combatant, CombatActionName.IceBoltParent);
  }

  predictFire(combatant: Combatant) {
    return this.getMedian(combatant, CombatActionName.Fire);
  }

  private getMedian(combatant: Combatant, actionName: CombatActionName) {
    const action = COMBAT_ACTIONS[actionName];
    const spec = getTooltipOffensiveSpec(action, combatant);
    invariant(spec !== undefined);
    const { hpChangeRange, hitChance, critChance, critMultiplierOption } = spec;
    const { evasion, physicalDamageReduction } = this.monsterDefenses;

    // claude: NumberRange.getAverage() floors, which would hide small improvements
    const averageDamage = (hpChangeRange.min + hpChangeRange.max) / 2;

    const isUnavoidable = action.getAccuracy(combatant, 1).type === ActionAccuracyType.Unavoidable;
    const accuracy = hitChance.beforeEvasion * 100;
    const chanceToHit = isUnavoidable
      ? 1
      : Math.min(100, Math.max(MIN_HIT_CHANCE, accuracy - evasion)) / 100;

    const critFactor = 1 + critChance * ((critMultiplierOption ?? 1) - 1);

    return averageDamage * chanceToHit * critFactor * (1 - physicalDamageReduction);
  }
}
