import ExcelJS from "exceljs";
import { CombatAttribute, EquipmentBaseItemMap, invariant } from "@speed-dungeon/common";
import type { EquipmentBaseItem } from "@speed-dungeon/common";
import type { EquipmentRequirementDerivationBasis } from "../pipeline/steps/equipment-attribute-requirements/equipment-attribute-requirement-basis.ts";
import {
  COMBATANT_CLASSES_BY_NAME,
  COMBAT_ATTRIBUTES_BY_NAME,
  EQUIPMENT_TYPES_BY_NAME,
  parseBaseItem,
} from "./enum-lookups.ts";
import { REQUIREMENT_BASES_SHEET } from "./sheet-schemas.ts";
import { SheetRow, readSheet } from "./workbook-reader.ts";

const ATTRIBUTE_SEPARATOR = ",";

export function assembleRequirementBases(
  workbook: ExcelJS.Workbook
): EquipmentRequirementDerivationBasis[] {
  const bases: EquipmentRequirementDerivationBasis[] = [];
  const claims = new RequirementBasisClaims();

  for (const row of readSheet(
    workbook,
    REQUIREMENT_BASES_SHEET.name,
    REQUIREMENT_BASES_SHEET.columns
  )) {
    // the sheet lists every base item, including the ones that should require nothing
    const mainClass = row.getEnumMemberOption(
      REQUIREMENT_BASES_SHEET.classColumn,
      COMBATANT_CLASSES_BY_NAME
    );
    if (mainClass === null) {
      assertNoDetailsWithoutClass(row);
      continue;
    }

    const equipmentType = row.getEnumMember("equipmentType", EQUIPMENT_TYPES_BY_NAME);
    const baseItem = parseBaseItem(equipmentType, row);
    const availabilityPercentile = readAvailabilityPercentile(row);

    for (const attribute of readAttributes(row)) {
      claims.claim(baseItem, attribute, row);
      bases.push({ baseItem, attribute, mainClass, availabilityPercentile });
    }
  }

  return bases;
}

/** two rows setting the same attribute of the same item would disagree about its requirement */
class RequirementBasisClaims {
  private claimingRows = new EquipmentBaseItemMap<Map<CombatAttribute, string>>();

  claim(baseItem: EquipmentBaseItem, attribute: CombatAttribute, row: SheetRow) {
    const claimsOnItem = this.claimingRows.getOrCreate(baseItem, () => new Map());
    const existing = claimsOnItem.get(attribute);
    invariant(
      existing === undefined,
      `${row.describe()}: ${CombatAttribute[attribute]} for this base item is already set by ${existing}`
    );
    claimsOnItem.set(attribute, row.describe());
  }
}

function assertNoDetailsWithoutClass(row: SheetRow) {
  for (const column of REQUIREMENT_BASES_SHEET.detailColumns) {
    invariant(
      row.getTextOption(column) === null,
      `${row.describe(column)} is filled in but the row names no ${REQUIREMENT_BASES_SHEET.classColumn}`
    );
  }
}

function readAttributes(row: SheetRow) {
  return row
    .getText("attributes")
    .split(ATTRIBUTE_SEPARATOR)
    .map((text) => {
      const name = text.trim();
      const attribute = COMBAT_ATTRIBUTES_BY_NAME.get(name);
      invariant(
        attribute !== undefined,
        `${row.describe("attributes")}: "${name}" is not a combat attribute`
      );
      return attribute;
    });
}

function readAvailabilityPercentile(row: SheetRow) {
  const percentile = row.getNumber("availabilityPercentile");
  invariant(
    percentile >= 0 && percentile <= 1,
    `${row.describe("availabilityPercentile")} is ${percentile}, which is not between 0 and 1`
  );
  return percentile;
}
