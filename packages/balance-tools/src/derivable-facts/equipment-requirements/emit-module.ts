import {
  BaseItemAttributeRequirement,
  CombatAttribute,
  EquipmentType,
} from "@speed-dungeon/common";
import {
  DERIVED_REQUIREMENTS_DIRECTORY,
  derivedRequirementsFileName,
} from "../../generated-file-contract.ts";
import { emitGeneratedModuleHeader, selectUsedImports } from "../../generated-module-header.ts";
import {
  BASE_ITEM_IMPORT_CANDIDATES,
  getBaseItemReference,
} from "../../workbook/base-item-reference.ts";
import { STUDY_NAME_SLUGS, StudyName } from "../../studies/study-name.ts";

// no node imports: the browser renders the text and the dev server only writes it

/**
 * Shorthand, so the compiler checks each name against a real binding rather than a string that would
 * go on looking right after a rename. Checked against common's barrel; the generated file imports
 * the same bindings re-exported by game-data-dependencies.
 */
const IMPORT_CANDIDATES = {
  ...BASE_ITEM_IMPORT_CANDIDATES,
  CombatAttribute,
  EquipmentType,
};

/** one module per study, wholly owned by it, so no generate ever has to merge with another's output */
export function generatedRequirementsModulePath(studyName: StudyName) {
  const fileName = derivedRequirementsFileName(STUDY_NAME_SLUGS[studyName]);
  return `${DERIVED_REQUIREMENTS_DIRECTORY}/${fileName}`;
}

export function generatedRequirementsConstName(studyName: StudyName) {
  return `EQUIPMENT_REQUIREMENTS_FROM_${STUDY_NAME_SLUGS[studyName].toUpperCase().replaceAll("-", "_")}`;
}

function emitRequirement({ baseItem, attribute, value }: BaseItemAttributeRequirement) {
  return `  {
    baseItem: {
      equipmentType: EquipmentType.${EquipmentType[baseItem.equipmentType]},
      baseItemType: ${getBaseItemReference(baseItem)},
    },
    attribute: CombatAttribute.${CombatAttribute[attribute]},
    value: ${value},
  }`;
}

export function emitEquipmentRequirementsModule(
  studyName: StudyName,
  requirements: BaseItemAttributeRequirement[]
) {
  const body = `
export const ${generatedRequirementsConstName(studyName)}: BaseItemAttributeRequirement[] = [
${requirements.map(emitRequirement).join(",\n")}${requirements.length === 0 ? "" : ","}
];
`;

  const header = emitGeneratedModuleHeader({
    source: `the ${STUDY_NAME_SLUGS[studyName]} study in packages/balance-tools`,
    regenerate: `run that study and press "generate equipment requirements"`,
    imports: [
      {
        from: "./game-data-dependencies.js",
        names: selectUsedImports(IMPORT_CANDIDATES, body),
        typeNames: ["BaseItemAttributeRequirement"],
      },
    ],
  });

  return `${header}${body}`;
}
