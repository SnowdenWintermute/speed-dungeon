import {
  AffixGenerator,
  AffixType,
  FloorNumber,
  iterateNumericEnumKeyedRecord,
  NormalizedPercentage,
  RandomNumberGenerationPolicyFactory,
  RoomNumber,
  TWO_HANDED_WEAPON_AFFIX_VALUE_MULTIPILER,
} from "@speed-dungeon/common";
import { BalancingStep } from "../../balance-pipeline-step.ts";
import { SimulatedDungeonRun } from "../../../simulated-dungeon-runs/index.ts";
import { SimulatedDungeonRunCharacterProfileBuilder } from "../../../simulated-dungeon-runs/simulated-run-characters/simulated-dungeon-run-character-profile-builder.ts";
import { GoalPerformanceChecker } from "../../../goal-performance-checkers/index.ts";
import { CharacterDefensiveAffixAccessRunReporter } from "./character-defensive-affix-access-run-reporter.ts";
import { CharacterSurvivabilityAsHitPointsFromDefensiveAffixesCalculator } from "./character-average-survivability-from-defensive-affixes-calculator.ts";

interface DesignTargets {
  defensiveAllocationIntensity: NormalizedPercentage;
}

type AverageCharacterSurvivabilityAsHitPointsByRoom = Map<FloorNumber, Map<RoomNumber, number>>;

// once the affix generator can be passed in attribute value ranges instead of using hard coded
// ranges, we could pass them in here.
// for now we use the designed values hard coded in the game.
// interface Inputs {
//   hitPointAffixRanges: number
// }

export class CharacterSurvivabilityAsHitPointsBalanceStep implements BalancingStep<
  DesignTargets,
  undefined,
  AverageCharacterSurvivabilityAsHitPointsByRoom
> {
  private affixGenerator = new AffixGenerator(
    RandomNumberGenerationPolicyFactory.allFixedPolicy(0.5)
  );

  constructor(
    readonly designTargets: DesignTargets,
    private runCount: number = 100
  ) {}

  // - run a dungeon loot drop study to determine the player character's average access
  //   to defensive affixes. On each floor, in each room, in each equipment slot, count the average
  //   available affixes and their tiers.
  // - we should now know the average count and average tier of defensive affixes
  //   equipped by characters on each floor, assuming they fully commit to allocating
  //   to defense
  // - use the designedDefensivePowerAllocationIntesity to determine how many
  //   defensive affixes and what average tier they would be for a player character
  //   on each floor
  // - we know the average hp provided by a flat affix per tier, the availability of
  //   each affix tier by floor, and the average count and tier of equipped defensive
  //   affixes, so we should know the average HP from affixes if all defensive affixes
  //   were flat hp.
  //
  // - declare a designedPercentTotalCharacterSurivabilityContributedFromWornAffixes
  //   meaning assuming the character wearing average count and tier affixes at
  //   the designedDefensivePowerAllocationIntesity, each affix contributes the
  //   declared percentage of the character's total surivivability, which in this
  //   study is all hit points
  // - for now we will represent all surivivability as hit points. later we can fill in
  //   survivability from evasion from inherent fitness, armor class from base armor, etc.
  // - if we know hp affix values, designedPercentTotalCharacterSurivabilityContributedFromWornAffixes
  //   and designedDefensivePowerAllocationIntesity, we can infer averageSurvivabilityFromNonAffixSourcesAsHitPoints
  // - with averageSurvivabilityFromNonAffixSourcesAsHitPoints, we can infer averageCharacterSurvivabilityAsHitPoints
  //   by floor

  compute(): AverageCharacterSurvivabilityAsHitPointsByRoom {
    const reports = [];
    for (let runIndex = 0; runIndex < this.runCount; runIndex += 1) {
      const report = new SimulatedDungeonRun(
        [],
        null,
        this.createSimulatedCharacterProfiles(),
        this.designTargets.defensiveAllocationIntensity,
        new CharacterDefensiveAffixAccessRunReporter()
      ).simulateRun();
      reports.push(report);
    }

    const averageSurvivabilityFromAffixSourcesAsHitPoints =
      new CharacterSurvivabilityAsHitPointsFromDefensiveAffixesCalculator().compute(reports);

    this.printResults(averageSurvivabilityFromAffixSourcesAsHitPoints);

    return averageSurvivabilityFromAffixSourcesAsHitPoints;
  }

  private printResults(
    averageSurvivabilityFromNonAffixSourcesAsHitPoints: Map<FloorNumber, Map<RoomNumber, number>>
  ) {
    console.log(
      "CharacterSurivivabilityAsHitPointsBalanceStep:",
      averageSurvivabilityFromNonAffixSourcesAsHitPoints
    );
  }

  private affixIsDefensive(affixType: AffixType) {
    return [
      AffixType.Fitness,
      AffixType.Hp,
      AffixType.Evasion,
      AffixType.FlatArmorClass,
      AffixType.PercentArmorClass,
    ].includes(affixType);
  }

  private goalPerformanceChecker = new GoalPerformanceChecker((combatant, profile, _floor) => {
    const { equipment } = combatant.getCombatantProperties();

    const defensiveAffixTiers: { tier: number; multiplier: number }[] = [];

    for (const equipmentWorn of equipment.getAllEquippedItems({
      includeUnselectedHotswapSlots: false,
    })) {
      for (const [_, affixes] of iterateNumericEnumKeyedRecord(equipmentWorn.affixes)) {
        for (const [affixType, affix] of iterateNumericEnumKeyedRecord(affixes)) {
          if (this.affixIsDefensive(affixType)) {
            defensiveAffixTiers.push({
              tier: affix.tier,
              multiplier: equipmentWorn.isTwoHanded()
                ? TWO_HANDED_WEAPON_AFFIX_VALUE_MULTIPILER
                : 1,
            });
          }
        }
      }
    }

    const isWearingPreferredEquipment = profile.isWearingPreferredHoldables(combatant);

    const score = defensiveAffixTiers.reduce(
      (accumulator, { tier, multiplier }) =>
        accumulator +
        this.affixGenerator.getAffixValueRange(AffixType.Hp, tier, multiplier).getAverage() *
          this.designTargets.defensiveAllocationIntensity,
      0
    );

    return { score, isWearingPreferredEquipment };
  });

  private createSimulatedCharacterProfiles() {
    const partyComposition = SimulatedDungeonRunCharacterProfileBuilder.randomizedStandardParty();
    const partyProfiles = partyComposition.map((value) => {
      return value.build(this.goalPerformanceChecker, []);
    });

    return partyProfiles;
  }
}
