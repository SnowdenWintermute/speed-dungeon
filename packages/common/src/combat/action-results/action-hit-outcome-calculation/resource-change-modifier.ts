import { HP_CALCLULATION_CONTEXTS } from "./hp-change-calculation-strategies/index.js";
import { ResourceChange, ResourceChangeSourceCategory } from "../../hp-change-source-types.js";
import { Percentage } from "../../../aliases.js";
import { EPSILON } from "../../../utils/index.js";
import { CombatActionHitOutcomeProperties } from "../../combat-actions/combat-action-hit-outcome-properties.js";
import { IActionUser } from "../../../action-user-context/action-user.js";
import { CombatantProperties } from "../../../combatants/combatant-properties.js";
import { CombatantTraitType } from "../../../combatants/combatant-traits/trait-types.js";

export class ResourceChangeModifier {
  constructor(
    private hitOutcomeProperties: CombatActionHitOutcomeProperties,
    private user: IActionUser,
    private target: CombatantProperties,
    private targetWillAttemptMitigation: boolean,
    private resourceChange: ResourceChange
  ) {}

  setResourceChange(resourceChange: ResourceChange) {
    this.resourceChange = resourceChange;
  }

  applyPostHitModifiers(wasBlocked: boolean, actionLevel: number) {
    const { hitOutcomeProperties, resourceChange, user, target } = this;

    this.applyCritMultiplier(actionLevel);
    this.applyKineticAffinities();
    this.applyElementalAffinities();
    if (wasBlocked) this.applyShieldBlock();

    this.convertResourceChangeValueToFinalSign();

    const resourceChangeCalculationContext =
      HP_CALCLULATION_CONTEXTS[this.resourceChange.source.category];

    resourceChangeCalculationContext.applyArmorClass(
      hitOutcomeProperties,
      resourceChange,
      user,
      actionLevel,
      target
    );
    resourceChangeCalculationContext.applySpirit(resourceChange, user, target);

    // this.resourceChange.value = Math.floor(resourceChange.value);
    // comment the line above and uncomment below to test magnitude-based flooring:
    this.resourceChange.value = floorSignedMagnitude(resourceChange.value);
  }

  private applyCritMultiplier(actionLevel: number) {
    if (!this.resourceChange.isCrit) {
      return;
    }
    let critMultiplier = this.hitOutcomeProperties.getCritMultiplier(this.user, actionLevel);
    if (critMultiplier === null) {
      critMultiplier = 1;
    }

    this.resourceChange.value *= this.getPhysicalCritMultiplierAfterTargetReduction(critMultiplier);
  }

  private getPhysicalCritMultiplierAfterTargetReduction(critMultiplier: number) {
    if (this.resourceChange.source.category !== ResourceChangeSourceCategory.Physical) {
      return critMultiplier;
    }
    if (!this.targetWillAttemptMitigation) {
      return critMultiplier;
    }

    const modifier = this.target.mitigationProperties.getPhysicalCritDamageModifier();
    // only the portion above a normal hit is reduced, so a fully mitigated crit still lands as a normal hit
    const critBonusMultiplier = critMultiplier - 1;

    return 1 + critBonusMultiplier * (1 + modifier);
  }

  private applyShieldBlock() {
    const blockDamageReductionNormalizedPercentage =
      this.target.mitigationProperties.getBlockReduction();
    const damageReduced = this.resourceChange.value * blockDamageReductionNormalizedPercentage;
    const damageAdjustedForBlock = this.resourceChange.value - damageReduced;
    this.resourceChange.value = Math.max(0, damageAdjustedForBlock);
  }

  private applyElementalAffinities() {
    const hpChangeElement = this.resourceChange.source.elementOption;
    if (hpChangeElement === undefined) return;
    const targetAffinities = this.target.mitigationProperties.getElementalAffinities();
    const affinityValue = targetAffinities[hpChangeElement] || 0;
    const afterAffinityApplied = this.applyAffinity(affinityValue);
    // target wanted to be hit, so don't reduce the incoming value
    if (
      Math.abs(afterAffinityApplied) < Math.abs(this.resourceChange.value) &&
      !this.targetWillAttemptMitigation
    )
      return;
    this.resourceChange.value = this.applyAffinity(affinityValue);
  }

  private applyKineticAffinities() {
    const kineticDamageType = this.resourceChange.source.kineticDamageTypeOption;
    if (kineticDamageType === undefined) return;
    const targetAffinities = this.target.mitigationProperties.getKineticImpactTypeAffinities();
    const affinityValue: Percentage = targetAffinities[kineticDamageType] || 0;

    const afterAffinityApplied = this.applyAffinity(affinityValue);
    // target wanted to be hit, so don't reduce the incoming value
    if (
      Math.abs(afterAffinityApplied) < Math.abs(this.resourceChange.value) &&
      !this.targetWillAttemptMitigation
    )
      return;
    this.resourceChange.value = this.applyAffinity(affinityValue);
  }

  private applyAffinity(affinityPercentage: number): number {
    if (affinityPercentage < 0) {
      // Takes extra damage
      const multiplier = 1 + Math.abs(affinityPercentage) / 100;
      return this.resourceChange.value * multiplier;
    } else if (affinityPercentage <= 100) {
      // Takes reduced damage
      const multiplier = 1 - affinityPercentage / 100;
      return this.resourceChange.value * multiplier;
    } else {
      // Takes healing instead of damage
      const capped = Math.min(affinityPercentage, 200);
      const multiplier = (capped - 100) / 100;
      return -this.resourceChange.value * multiplier;
    }
  }

  convertResourceChangeValueToFinalSign() {
    const targetIsUndead = this.target.abilityProperties
      .getTraitProperties()
      .hasTraitType(CombatantTraitType.Undead);
    // if it wasn't intended as healing, but is actually healing target due to affinities,
    // don't "un healify" the hp change here
    const { resourceChange } = this;
    const targetIsBeingHealedFromAffinities = resourceChange.value > 0;

    const shouldKeepSign =
      resourceChange.source.isHealing && targetIsBeingHealedFromAffinities && !targetIsUndead;

    if (!shouldKeepSign) resourceChange.value *= -1;
  }
}

// floors the magnitude of a signed value rather than the signed value itself. for damage (negative
// at this point) Math.floor rounds away from zero and inflates the number; this rounds the magnitude
// down instead. EPSILON absorbs float drift so a value like -3.0000001 doesn't tip to -4. 0 is allowed.
function floorSignedMagnitude(value: number): number {
  return Math.sign(value) * Math.floor(Math.abs(value) + EPSILON);
}
