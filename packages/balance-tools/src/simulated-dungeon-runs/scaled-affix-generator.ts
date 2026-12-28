import {
  AffixGenerator,
  AffixType,
  NormalizedPercentage,
  randBetween,
  RandomNumberGenerationPolicy,
} from "@speed-dungeon/common";

export class ScaledAffixGenerator extends AffixGenerator {
  constructor(
    rngPolicy: RandomNumberGenerationPolicy,
    private scalar: NormalizedPercentage
  ) {
    super(rngPolicy);
  }

  override rollAffixValue(affixType: AffixType, tier: number, rangeMultiplier: number): number {
    const range = this.getAffixValueRange(affixType, tier, rangeMultiplier);
    return Math.round(randBetween(range.min, range.max, this.rngPolicy.affixValue) * this.scalar);
  }
}
