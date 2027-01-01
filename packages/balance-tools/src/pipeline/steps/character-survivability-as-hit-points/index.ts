import {
  AffixGenerator,
  AffixType,
  FloorNumber,
  iterateNumericEnumKeyedRecord,
  MapUtils,
  NormalizedPercentage,
  RandomNumberGenerationPolicyFactory,
  RoomNumber,
  roundToTwoDecimalPlaces,
  TWO_HANDED_WEAPON_AFFIX_VALUE_MULTIPILER,
} from "@speed-dungeon/common";
import { BalancingStep } from "../../balance-pipeline-step.ts";
import { SimulatedDungeonRun } from "../../../simulated-dungeon-runs/index.ts";
import { SimulatedDungeonRunCharacterProfileBuilder } from "../../../simulated-dungeon-runs/simulated-run-characters/simulated-dungeon-run-character-profile-builder.ts";
import { GoalPerformanceChecker } from "../../../goal-performance-checkers/index.ts";
import { CharacterDefensiveAffixAccessRunReporter } from "./character-defensive-affix-access-run-reporter.ts";
import { CharacterSurvivabilityAsHitPointsFromDefensiveAffixesCalculator } from "./character-average-survivability-from-defensive-affixes-calculator.ts";
import { affixIsDefensive } from "./affix-is-defensive.ts";

interface DesignTargets {
  defensiveAllocationIntensity: NormalizedPercentage;
}

interface Output {
  averageCharacterSurvivabilityAsHitPointsByRoom: Map<FloorNumber, Map<RoomNumber, number>>;
  averageWornAffixCountsByRoom: Map<FloorNumber, Map<RoomNumber, number>>;
}

// once the affix generator can be passed in attribute value ranges instead of using hard coded
// ranges, we could pass them in here.
// for now we use the designed values hard coded in the game.
// interface Inputs {
//   hitPointAffixRanges: number
// }

export class CharacterSurvivabilityAsHitPointsBalanceStep implements BalancingStep<
  DesignTargets,
  undefined,
  Output
> {
  private affixGenerator = new AffixGenerator(
    RandomNumberGenerationPolicyFactory.allFixedPolicy(0.5)
  );

  constructor(
    readonly designTargets: DesignTargets,
    private runCount: number = 100
  ) {}

  compute(): Output {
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

    const result = new CharacterSurvivabilityAsHitPointsFromDefensiveAffixesCalculator().compute(
      reports
    );

    const { averageCharacterSurvivabilityAsHitPointsByRoom, averageWornAffixCountsByRoom } = result;

    this.printResults(averageCharacterSurvivabilityAsHitPointsByRoom, averageWornAffixCountsByRoom);

    return result;
  }

  private printResults(
    averageSurvivabilityFromNonAffixSourcesAsHitPoints: Map<FloorNumber, Map<RoomNumber, number>>,
    averageWornAffixCountsByRoom: Map<FloorNumber, Map<RoomNumber, number>>
  ) {
    console.log("CharacterSurivivabilityAsHitPointsBalanceStep:");
    for (const [floorNumber, rooms] of averageSurvivabilityFromNonAffixSourcesAsHitPoints) {
      console.log(`Floor`, floorNumber);
      for (const [roomNumber, value] of rooms) {
        const affixCount = MapUtils.requireEntry(
          MapUtils.requireEntry(averageWornAffixCountsByRoom, floorNumber),
          roomNumber
        );
        console.log(
          `Room ${roomNumber}:`,
          roundToTwoDecimalPlaces(value),
          `Affix count:`,
          roundToTwoDecimalPlaces(affixCount * this.designTargets.defensiveAllocationIntensity)
        );
      }
    }
  }

  private goalPerformanceChecker = new GoalPerformanceChecker((combatant, profile, _floor) => {
    const { equipment } = combatant.getCombatantProperties();

    const defensiveAffixTiers: { tier: number; multiplier: number }[] = [];

    for (const equipmentWorn of equipment.getAllEquippedItems({
      includeUnselectedHotswapSlots: false,
    })) {
      for (const [_, affixes] of iterateNumericEnumKeyedRecord(equipmentWorn.affixes)) {
        for (const [affixType, affix] of iterateNumericEnumKeyedRecord(affixes)) {
          if (affixIsDefensive(affixType)) {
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
