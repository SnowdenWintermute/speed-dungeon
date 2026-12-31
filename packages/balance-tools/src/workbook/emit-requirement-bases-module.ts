import fs from "node:fs";
import path from "node:path";
import { CombatAttribute, CombatantClass, EquipmentType } from "@speed-dungeon/common";
import type { EquipmentRequirementDerivationBasis } from "../pipeline/steps/equipment-attribute-requirements/equipment-attribute-requirement-basis.ts";
import { emitGeneratedModuleHeader, selectUsedImports } from "../generated-module-header.ts";
import { BASE_ITEM_IMPORT_CANDIDATES, getBaseItemReference } from "./base-item-reference.ts";
import { PACKAGE_ROOT, WORKBOOK_SOURCE, WORKBOOK_SYNC_COMMAND } from "./game-data-paths.ts";

export const GENERATED_REQUIREMENT_BASES_PATH = path.join(
  PACKAGE_ROOT,
  "src",
  "pipeline",
  "steps",
  "equipment-attribute-requirements",
  "equipment-requirement-derivation-bases.generated.ts"
);

/** shorthand, so the compiler checks each name against the binding the generated file will import */
const IMPORT_CANDIDATES = {
  ...BASE_ITEM_IMPORT_CANDIDATES,
  CombatAttribute,
  CombatantClass,
  EquipmentType,
};

function emitHeader(body: string) {
  return emitGeneratedModuleHeader({
    source: WORKBOOK_SOURCE,
    regenerate: WORKBOOK_SYNC_COMMAND,
    imports: [
      { from: "@speed-dungeon/common", names: selectUsedImports(IMPORT_CANDIDATES, body) },
      {
        from: "./equipment-attribute-requirement-basis.ts",
        typeNames: ["EquipmentRequirementDerivationBasis"],
      },
    ],
  });
}

function emitBasis(basis: EquipmentRequirementDerivationBasis) {
  const { baseItem, attribute, mainClass, availabilityPercentile } = basis;
  return `  {
    baseItem: {
      equipmentType: EquipmentType.${EquipmentType[baseItem.equipmentType]},
      baseItemType: ${getBaseItemReference(baseItem)},
    },
    attribute: CombatAttribute.${CombatAttribute[attribute]},
    mainClass: CombatantClass.${CombatantClass[mainClass]},
    availabilityPercentile: ${availabilityPercentile},
  },`;
}

export function emitRequirementBasesModule(bases: EquipmentRequirementDerivationBasis[]) {
  const body = `
export const EQUIPMENT_REQUIREMENT_DERIVATION_BASES: EquipmentRequirementDerivationBasis[] = [
${bases.map(emitBasis).join("\n")}
];
`;
  fs.writeFileSync(GENERATED_REQUIREMENT_BASES_PATH, `${emitHeader(body)}${body}`);
  return GENERATED_REQUIREMENT_BASES_PATH;
}
