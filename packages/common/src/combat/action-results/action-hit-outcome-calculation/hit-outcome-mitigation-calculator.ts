import { MAX_CRIT_CHANCE, MIN_HIT_CHANCE } from "../../../app-consts.js";
import { IActionUser } from "../../../action-user-context/action-user.js";
import { CombatAttribute } from "../../../combatants/attributes/index.js";
import { Combatant } from "../../../combatants/index.js";
import { HitOutcome } from "../../../hit-outcome.js";
import { ActionRank, NormalizedPercentage } from "../../../aliases.js";
import { ActionAccuracyType } from "../../combat-actions/combat-action-accuracy.js";
import { CombatActionResource } from "../../combat-actions/combat-action-hit-outcome-properties.js";
import { CombatActionComponent } from "../../combat-actions/index.js";
import { ResourceChangePropertiesStrategy } from "../../combat-actions/action-implementations/resource-change-properties-strategy.js";
import { ProhibitedTargetCombatantStates } from "../../combat-actions/prohibited-target-combatant-states.js";
import {
  ResourceChange,
  ResourceChangeSource,
  ResourceChangeSourceCategory,
} from "../../hp-change-source-types.js";
import { CombatantProperties } from "../../../combatants/combatant-properties.js";
import { CombatantTraitType } from "../../../combatants/combatant-traits/trait-types.js";
import { CombatActionRequiredRange } from "../../combat-actions/combat-action-range.js";
import { rollNormalized } from "../../../utils/rand-between.js";
import { CombatActionIntent } from "../../combat-actions/combat-action-intent.js";
import {
  RandomNumberGenerationPolicy,
  rollIsSuccess,
} from "../../../utility-classes/random-number-generation-policy.js";
import { ResourceChangeModifier } from "./resource-change-modifier.js";

export class HitOutcomeMitigationCalculator {
  // found to be expensive to compute when profiling the
  // analysis simulated dungeon runs, cached since used by
  // multiple functions at the time
  private targetWillAttemptMitigation: boolean;

  constructor(
    private action: CombatActionComponent,
    private actionRank: ActionRank,
    private user: IActionUser,
    private targetCombatant: Combatant,
    private incomingResourceChangesPerTarget: null | Partial<
      Record<
        CombatActionResource,
        {
          valuePerTarget: number;
          source: ResourceChangeSource;
        }
      >
    >,
    private rngPolicy: RandomNumberGenerationPolicy,
    private resourceChangePropertiesStrategy: ResourceChangePropertiesStrategy
  ) {
    this.targetWillAttemptMitigation = this.computeTargetWillAttemptMitigation();
  }

  // callers construct with a target and then set that same target before resolving it, so without
  // this guard the constructor's computation is immediately thrown away and redone
  setTargetCombatant(targetCombatant: Combatant) {
    const targetIsUnchanged = targetCombatant === this.targetCombatant;
    if (targetIsUnchanged) {
      return;
    }
    this.targetCombatant = targetCombatant;
    this.targetWillAttemptMitigation = this.computeTargetWillAttemptMitigation();
  }

  rollHitMitigationEvents() {
    const { targetWillAttemptMitigation } = this;

    const user = this.user;
    const target = this.targetCombatant;

    // HITS
    const normalizedChanceToHit = HitOutcomeMitigationCalculator.getActionHitChance(
      this.action,
      user,
      this.actionRank,
      targetWillAttemptMitigation,
      target.combatantProperties
    );

    // it is possible to miss a target who is not attempting mitigation if your accuracy
    // is just that bad
    const hitRoll = rollNormalized(this.rngPolicy.hitChance);
    const wouldHitIfNotEvaded = rollIsSuccess({
      roll: hitRoll,
      successChance: normalizedChanceToHit.beforeEvasion,
    });
    const isMiss = !wouldHitIfNotEvaded;
    if (isMiss) return [HitOutcome.Miss];

    if (!targetWillAttemptMitigation) return [HitOutcome.Hit];

    const isHit = rollIsSuccess({
      roll: hitRoll,
      successChance: normalizedChanceToHit.afterEvasion,
    });
    const isEvaded = !isMiss && !isHit;
    if (isEvaded) return [HitOutcome.Evade];

    const { hitOutcomeProperties } = this.action;

    const { actionRank } = this;

    const willAttemptParry =
      hitOutcomeProperties.getIsParryable(user, actionRank) &&
      target.combatantProperties.mitigationProperties.canParry();

    // PARRIES
    if (willAttemptParry) {
      const normalizedChanceToParry = HitOutcomeMitigationCalculator.getParryChance(user, target);
      // const percentChanceToParry = 5;
      const parryRoll = rollNormalized(this.rngPolicy.parry);
      const isParried = rollIsSuccess({ roll: parryRoll, successChance: normalizedChanceToParry });
      if (isParried) return [HitOutcome.Parry];
    }

    // COUNTERATTACKS
    if (hitOutcomeProperties.getCanTriggerCounterattack(user, actionRank)) {
      // @TODO - derrive this from various combatant properties
      const normalizedChanceToCounterAttack = HitOutcomeMitigationCalculator.getCounterattackChance(
        user,
        target
      );
      const counterAttackRoll = rollNormalized(this.rngPolicy.counterAttack);
      const isCounterAttacked = rollIsSuccess({
        roll: counterAttackRoll,
        successChance: normalizedChanceToCounterAttack,
      });
      // const isCounterAttacked = percentChanceToCounterAttack !== 0;
      if (isCounterAttacked) return [HitOutcome.Counterattack];
    }

    // RESISTS
    if (hitOutcomeProperties.getResistChance !== undefined) {
      const resistChance = hitOutcomeProperties.getResistChance(user, this.actionRank, target);

      const resistRoll = rollNormalized(this.rngPolicy.spellResist);
      const isResisted = rollIsSuccess({
        roll: resistRoll,
        successChance: resistChance,
      });

      if (isResisted) {
        return [HitOutcome.Resist];
      }
    }

    // it is possible that an ability hits, but does not change resource values, ex: a spell that only induces a condition
    const flagsToReturn: HitOutcome[] = [HitOutcome.Hit];

    // BLOCK
    const actionHasResourceChanges = this.incomingResourceChangesPerTarget !== null;
    if (actionHasResourceChanges) {
      if (
        hitOutcomeProperties.getIsBlockable(user, actionRank) &&
        target.combatantProperties.mitigationProperties.canBlock()
      ) {
        const normalizedPercentChanceToBlock = HitOutcomeMitigationCalculator.getShieldBlockChance(
          user,
          target
        );

        const blockRoll = rollNormalized(this.rngPolicy.shieldBlock);
        const isBlocked = rollIsSuccess({
          roll: blockRoll,
          successChance: normalizedPercentChanceToBlock,
        });

        if (isBlocked) {
          flagsToReturn.push(HitOutcome.ShieldBlock);
        }
      }
    }

    return flagsToReturn;
  }

  private computeTargetWillAttemptMitigation() {
    const targetCombatantProperties = this.targetCombatant.combatantProperties;
    const hpChangePropertiesGetterOption =
      this.resourceChangePropertiesStrategy.getResourceChangePropertiesGetters(this.action.name)[
        CombatActionResource.HitPoints
      ];
    const hpChangePropertiesOption = hpChangePropertiesGetterOption
      ? hpChangePropertiesGetterOption(
          this.user,
          this.action.hitOutcomeProperties,
          this.actionRank,
          targetCombatantProperties
        )
      : null;

    // regardless of the action intent, don't try to evade if would be healed
    if (hpChangePropertiesOption) {
      const { resourceChangeSource } = hpChangePropertiesOption;
      const { isHealing } = resourceChangeSource;

      const isUndead = targetCombatantProperties.abilityProperties
        .getTraitProperties()
        .hasTraitType(CombatantTraitType.Undead);

      if (isHealing && isUndead) return true;
      if (isHealing) return false;

      const { elementOption } = resourceChangeSource;
      if (elementOption) {
        const targetAffinities =
          targetCombatantProperties.mitigationProperties.getElementalAffinities();
        const targetAffinity = targetAffinities[elementOption];
        if (targetAffinity && targetAffinity > 100) return false;
      }
    }

    // finally resolve based on action intent
    if (this.action.targetingProperties.intent === CombatActionIntent.Malicious) return true;
    else return false;
  }

  modifyIncomingResourceChange(
    resourceType: CombatActionResource,
    resourceChange: ResourceChange,
    wasBlocked: boolean,
    actionRank: ActionRank
  ) {
    const target = this.targetCombatant.combatantProperties;

    const { targetWillAttemptMitigation } = this;

    const normalizedChanceToCrit = HitOutcomeMitigationCalculator.getActionCritChance(
      this.action,
      this.actionRank,
      this.user,
      target,
      targetWillAttemptMitigation,
      resourceType,
      resourceChange.source
    );

    const critRoll = rollNormalized(this.rngPolicy.criticalStrike);
    resourceChange.isCrit = rollIsSuccess({
      roll: critRoll,
      successChance: normalizedChanceToCrit,
    });

    const resourceChangeModifier = new ResourceChangeModifier(
      this.action.hitOutcomeProperties,
      this.user,
      this.targetCombatant.combatantProperties,
      targetWillAttemptMitigation,
      resourceChange
    );

    resourceChangeModifier.applyPostHitModifiers(wasBlocked, actionRank);
  }

  static getActionHitChance(
    combatAction: CombatActionComponent,
    user: IActionUser,
    actionRank: number,
    targetWillAttemptToEvade: boolean,
    target: CombatantProperties
  ): { beforeEvasion: NormalizedPercentage; afterEvasion: NormalizedPercentage } {
    const targetEvasion = target.attributeProperties.getAttributeValue(CombatAttribute.Evasion);
    const canHitDeadCombatants =
      !combatAction.targetingProperties.prohibitedHitCombatantStates.includes(
        ProhibitedTargetCombatantStates.Dead
      );
    const targetIsDead = target.isDead();
    if (targetIsDead && !canHitDeadCombatants) {
      return { beforeEvasion: 0, afterEvasion: 0 };
    }

    const actionBaseAccuracy = combatAction.getAccuracy(user, actionRank);
    if (actionBaseAccuracy.type === ActionAccuracyType.Unavoidable) {
      return { beforeEvasion: 1, afterEvasion: 1 };
    }

    const finalTargetEvasion = !targetWillAttemptToEvade ? 0 : targetEvasion;
    const accComparedToEva = actionBaseAccuracy.value - finalTargetEvasion;
    let afterEvasion = Math.max(MIN_HIT_CHANCE, accComparedToEva);

    const canNotReachTargetForMeleeAction =
      user.targetFlyingConditionPreventsReachingMeleeRange(target);

    const isMeleeAction =
      combatAction.targetingProperties.getRequiredRange(user, combatAction) ===
      CombatActionRequiredRange.Melee;

    if (isMeleeAction && canNotReachTargetForMeleeAction) {
      afterEvasion = 0;
    }

    const normalizedAccuracy = actionBaseAccuracy.value / 100;
    const normalizedAfterEvasionHitChance = afterEvasion / 100;

    return {
      beforeEvasion: normalizedAccuracy,
      afterEvasion: normalizedAfterEvasionHitChance,
    };
  }

  static getActionCritChance(
    action: CombatActionComponent,
    actionRank: number,
    user: IActionUser,
    target: CombatantProperties,
    targetWillAttemptMitigation: boolean,
    resourceType: CombatActionResource,
    resourceChangeSource: ResourceChangeSource
  ) {
    const actionBaseCritChance = action.getCritChance(user, actionRank);

    const critIsAvoidable =
      targetWillAttemptMitigation &&
      HitOutcomeMitigationCalculator.resourceChangeIsPhysicalDamageToHitPoints(
        resourceType,
        resourceChangeSource
      );

    const targetCritAvoidance = critIsAvoidable
      ? target.mitigationProperties.getPhysicalCritEvasion()
      : 0;

    const finalUnroundedCritChance = (actionBaseCritChance || 0) - targetCritAvoidance;
    const bounded = Math.max(0, Math.min(MAX_CRIT_CHANCE, finalUnroundedCritChance));

    return bounded;
  }

  static resourceChangeIsPhysicalDamageToHitPoints(
    resourceType: CombatActionResource,
    resourceChangeSource: ResourceChangeSource
  ) {
    if (resourceType !== CombatActionResource.HitPoints) {
      return false;
    }
    if (resourceChangeSource.isHealing) {
      return false;
    }

    return resourceChangeSource.category === ResourceChangeSourceCategory.Physical;
  }

  static getParryChance(aggressor: IActionUser, defender: Combatant): NormalizedPercentage {
    // derive this from attributes (focus?), traits (parryBonus) and conditions (parryStance)
    // and probably put it on the action configs (like combatActionProperties.getChanceToBeParried())
    return defender.getCombatantProperties().mitigationProperties.getParryChance();
  }

  static getCounterattackChance(aggressor: IActionUser, defender: Combatant): NormalizedPercentage {
    // derive this from attributes (focus?), traits (parryBonus) and conditions (parryStance)
    // and probably put it on the action configs
    return defender.getCombatantProperties().mitigationProperties.getCounterattackChance();
  }

  static getShieldBlockChance(aggressor: IActionUser, defender: Combatant): NormalizedPercentage {
    return defender.getCombatantProperties().mitigationProperties.getBlockChance();
    // note:
    // FFXI formula: BlockRate = SizeBaseBlockRate + ((ShieldSkill - AttackerCombatSkill) × 0.2325)
  }
}
