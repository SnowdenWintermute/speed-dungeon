import {
  Combatant,
  CombatantProperties,
  CombatAttribute,
  TECHNIQUE_TO_ACCURACY_RATIO,
  Equipment,
} from "@speed-dungeon/common";
import {
  AnalysisCombatantReport,
  RoomReportingRunReporter,
} from "../../analysis-runs/analysis-run-reporter.ts";

/** every field is accuracy, including the ones technique supplies, so they read against each other */
export interface AccuracyBySource {
  fromAccuracyAffixOnGear: number;
  fromTechniqueAffixOnGear: number;
  fromAllocated: number;
  fromInherent: number;
}

export interface MaxAccuracyCombatantReport extends AnalysisCombatantReport {
  /**
   * Read from the combatant. The sources below attribute it and will not re-sum to it exactly:
   * getCombatantTotalAttributes derives accuracy from *total* technique and floors the result once,
   * where attributing per source floors each source separately.
   */
  totalAccuracy: number;
  accuracyBySource: AccuracyBySource;
}

export class MaxAccuracyRunReporter extends RoomReportingRunReporter<MaxAccuracyCombatantReport> {
  /**
   * Read through `Equipment.getAttributesOnEquipmentList`, which is what the combatant's own total
   * reads through, so the two agree. Summing affix values per item instead would not: the analysis
   * driver swaps that static for one scaling every attribute by the allocation intensity, so at
   * anything under 100% a per-item read reports gear the character never actually received.
   */
  private getGearContributions(combatantProperties: CombatantProperties) {
    const fromEquipment = Equipment.getAttributesOnEquipmentList([
      ...combatantProperties.equipment.getAllEquippedItems({ includeUnselectedHotswapSlots: false }),
    ]);

    return {
      technique: fromEquipment[CombatAttribute.Technique],
      fromAccuracyAffix: fromEquipment[CombatAttribute.Accuracy],
    };
  }

  protected getCombatantReport(
    combatant: Combatant,
    totalAccuracy: number
  ): MaxAccuracyCombatantReport {
    const combatantProperties = combatant.getCombatantProperties();
    const gear = this.getGearContributions(combatantProperties);
    const { attributeProperties } = combatantProperties;
    const allocated = attributeProperties.getAllocatedAttributes();
    const inherent = attributeProperties.getInherentAttributes();

    return {
      ...this.commonCombatantFields(combatant),
      totalAccuracy,
      accuracyBySource: {
        fromAccuracyAffixOnGear: gear.fromAccuracyAffix,
        fromTechniqueAffixOnGear: gear.technique * TECHNIQUE_TO_ACCURACY_RATIO,
        // accuracy itself is not point assignable, so every allocated point of it comes via technique
        fromAllocated: allocated[CombatAttribute.Technique] * TECHNIQUE_TO_ACCURACY_RATIO,
        fromInherent:
          inherent[CombatAttribute.Accuracy] +
          inherent[CombatAttribute.Technique] * TECHNIQUE_TO_ACCURACY_RATIO,
      },
    };
  }
}
