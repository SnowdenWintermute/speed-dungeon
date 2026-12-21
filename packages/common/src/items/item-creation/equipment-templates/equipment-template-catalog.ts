import { NormalizedPercentage } from "../../../aliases.js";
import { DEEPEST_FLOOR } from "../../../app-consts.js";
import { ResourceChangeSource } from "../../../combat/hp-change-source-types.js";
import { CombatAttribute } from "../../../combatants/attributes/index.js";
import { ERROR_MESSAGES } from "../../../errors/index.js";
import { NumberRange } from "../../../primatives/number-range.js";
import { invariant, iterateNumericEnumKeyedRecord } from "../../../utils/index.js";
import { MapUtils } from "../../../utils/map-utils.js";
import { PrefixType, SuffixType } from "../../equipment/affixes.js";
import { ArmorCategory } from "../../equipment/equipment-properties/armor-properties.js";
import { ShieldSize } from "../../equipment/equipment-properties/shield-properties.js";
import { EquipmentBaseItem, EquipmentType } from "../../equipment/equipment-types/index.js";
import {
  ArmorGenerationTemplate,
  EquipmentGenerationTemplate,
  ShieldGenerationTemplate,
  WeaponGenerationTemplate,
} from "./base-templates.js";
import { BASE_EQUIPMENT_ARMOR_CLASS_RANGES } from "./base-armor-class.generated.js";
import { EQUIPMENT_TEMPLATE_SPECS } from "./game-data.generated.js";
import { EQUIPMENT_REQUIREMENTS_FROM_ATTACK_DAMAGE_GROUP_ONE } from "./requirements-from-attack-damage-group-one.generated.js";
import { EQUIPMENT_REQUIREMENTS_FROM_CASTER_DAMAGE_MIXED } from "./requirements-from-caster-damage-mixed.generated.js";
import { EQUIPMENT_REQUIREMENTS_FROM_CASTER_DUAL_RANGED } from "./requirements-from-caster-dual-ranged.generated.js";

/** the compiler checks this shape; the repository checks the things a type cannot express */
export interface EquipmentTemplateSpec {
  baseItem: EquipmentBaseItem;
  levelRange: NumberRange;
  maxDurability: null | number;
  requirements: Partial<Record<CombatAttribute, number>>;
  possibleAffixes: {
    prefix: Partial<Record<PrefixType, number>>;
    suffix: Partial<Record<SuffixType, number>>;
  };
  damage: null | NumberRange;
  damageClassificationsCount: null | number;
  damageClassifications: ResourceChangeSource[];
  /** how far either side of its average armor class an item can roll, as a fraction of that average */
  armorClassVariability: null | NormalizedPercentage;
  armorClassMultiplierOverride: null | NormalizedPercentage;
  armorCategory: null | ArmorCategory;
  shieldSize: null | ShieldSize;
}

/** one of possibly several attributes a base item asks for, which the catalog gathers together */
export interface BaseItemAttributeRequirement {
  baseItem: EquipmentBaseItem;
  attribute: CombatAttribute;
  value: number;
}

export interface BaseEquipmentArmorClassRange {
  baseItem: EquipmentBaseItem;
  min: number;
  max: number;
}

export class EquipmentTemplateCatalog {
  private templatesByType: Record<EquipmentType, Map<number, EquipmentGenerationTemplate>> = {
    [EquipmentType.BodyArmor]: new Map(),
    [EquipmentType.HeadGear]: new Map(),
    [EquipmentType.Ring]: new Map(),
    [EquipmentType.Amulet]: new Map(),
    [EquipmentType.OneHandedMeleeWeapon]: new Map(),
    [EquipmentType.TwoHandedMeleeWeapon]: new Map(),
    [EquipmentType.TwoHandedRangedWeapon]: new Map(),
    [EquipmentType.Shield]: new Map(),
  };

  constructor(
    specs: EquipmentTemplateSpec[],
    requirements: BaseItemAttributeRequirement[],
    baseArmorClassValueRanges: BaseEquipmentArmorClassRange[] | null
  ) {
    const derivedRequirements = gatherRequirementsByBaseItem(requirements);

    for (const spec of specs) {
      assertSpecIsCoherent(spec);
      const { equipmentType, baseItemType } = spec.baseItem;
      invariant(
        !this.templatesByType[equipmentType].has(baseItemType),
        `${describeBaseItem(spec.baseItem)} has more than one game data entry`
      );
      this.templatesByType[equipmentType].set(
        baseItemType,
        assembleTemplate(
          spec,
          derivedRequirements[equipmentType].get(baseItemType) ?? {},
          baseArmorClassValueRanges
        )
      );
    }
  }

  getTemplate(baseItem: EquipmentBaseItem): EquipmentGenerationTemplate {
    const template = this.templatesByType[baseItem.equipmentType].get(baseItem.baseItemType);
    invariant(
      template !== undefined,
      `${ERROR_MESSAGES.ITEM.INVALID_PROPERTIES}: no generation template for ${describeBaseItem(
        baseItem
      )}`
    );
    return template;
  }

  requireTemplateSpec(equipmentBaseItem: EquipmentBaseItem) {
    const result = EQUIPMENT_TEMPLATE_SPECS.find(
      ({ baseItem }) =>
        baseItem.equipmentType === equipmentBaseItem.equipmentType &&
        baseItem.baseItemType === equipmentBaseItem.baseItemType
    );

    invariant(result !== undefined);

    return result;
  }
}

// each study that derives requirements owns the module they are read from
export const DERIVED_EQUIPMENT_ATTRIBUTE_REQUIREMENTS: BaseItemAttributeRequirement[] = [
  ...EQUIPMENT_REQUIREMENTS_FROM_ATTACK_DAMAGE_GROUP_ONE,
  ...EQUIPMENT_REQUIREMENTS_FROM_CASTER_DAMAGE_MIXED,
  ...EQUIPMENT_REQUIREMENTS_FROM_CASTER_DUAL_RANGED,
];

let catalog: null | EquipmentTemplateCatalog = null;

/** built on first use rather than at module scope: importing anything from common should not run
 * game data validation */
export function getEquipmentTemplateCatalog() {
  if (catalog === null) {
    catalog = new EquipmentTemplateCatalog(
      EQUIPMENT_TEMPLATE_SPECS,
      DERIVED_EQUIPMENT_ATTRIBUTE_REQUIREMENTS,
      BASE_EQUIPMENT_ARMOR_CLASS_RANGES
    );
  }
  return catalog;
}

function describeBaseItem(baseItem: EquipmentBaseItem) {
  return `${EquipmentType[baseItem.equipmentType]} ${baseItem.baseItemType}`;
}

/** what the compiler cannot check about a hand authored spreadsheet: that its numbers relate to each
 * other sanely. a zero to zero damage range is legal — an inverted one is not */
function assertSpecIsCoherent(spec: EquipmentTemplateSpec) {
  const name = describeBaseItem(spec.baseItem);

  assertRangeIsValid(spec.levelRange, `${name} level range`);
  invariant(
    spec.levelRange.min >= 0 && spec.levelRange.max <= DEEPEST_FLOOR,
    `${name} level range ${spec.levelRange.min}-${spec.levelRange.max} falls outside floors 0-${DEEPEST_FLOOR}`
  );

  if (spec.damage !== null) {
    assertRangeIsValid(spec.damage, `${name} damage range`);
  }
  if (spec.armorClassVariability !== null) {
    invariant(
      spec.armorClassVariability >= 0 && spec.armorClassVariability < 1,
      `${name} has an armor class variability of ${spec.armorClassVariability}`
    );
  }
  if (spec.maxDurability !== null) {
    invariant(spec.maxDurability > 0, `${name} has a max durability of ${spec.maxDurability}`);
  }

  for (const [, maxTier] of iterateNumericEnumKeyedRecord(spec.possibleAffixes.prefix)) {
    assertAffixTierIsRollable(maxTier, name);
  }
  for (const [, maxTier] of iterateNumericEnumKeyedRecord(spec.possibleAffixes.suffix)) {
    assertAffixTierIsRollable(maxTier, name);
  }
}

function assertRangeIsValid(range: NumberRange, description: string) {
  invariant(range.isValid(), `${description} is inverted: ${range.min}-${range.max}`);
}

/** rollAffixTier floors its result at 1, so a zero or negative max tier would silently roll as 1
 * rather than reading as the typo it is */
function assertAffixTierIsRollable(maxTier: number, name: string) {
  invariant(maxTier >= 1, `${name} has an affix max tier of ${maxTier}`);
}

function emptyRequirementsByType(): Record<
  EquipmentType,
  Map<number, Partial<Record<CombatAttribute, number>>>
> {
  return {
    [EquipmentType.BodyArmor]: new Map(),
    [EquipmentType.HeadGear]: new Map(),
    [EquipmentType.Ring]: new Map(),
    [EquipmentType.Amulet]: new Map(),
    [EquipmentType.OneHandedMeleeWeapon]: new Map(),
    [EquipmentType.TwoHandedMeleeWeapon]: new Map(),
    [EquipmentType.TwoHandedRangedWeapon]: new Map(),
    [EquipmentType.Shield]: new Map(),
  };
}

/**
 * Two studies both deriving, say, strength for the same body armor would each be right on their own
 * terms and disagree, and the file generated last would win silently. The workbook rejects that when
 * the target rows are read; this catches the case where one study's module was regenerated and the
 * other's was not.
 */
function gatherRequirementsByBaseItem(requirements: BaseItemAttributeRequirement[]) {
  const gathered = emptyRequirementsByType();

  for (const { baseItem, attribute, value } of requirements) {
    const forBaseItem = MapUtils.getOrCreate(
      gathered[baseItem.equipmentType],
      baseItem.baseItemType,
      (): Partial<Record<CombatAttribute, number>> => ({})
    );

    invariant(
      forBaseItem[attribute] === undefined,
      `${describeBaseItem(baseItem)} has ${CombatAttribute[attribute]} derived more than once — ` +
        `regenerate the studies so only one derives it`
    );
    forBaseItem[attribute] = value;
  }

  return gathered;
}

function assembleTemplate(
  spec: EquipmentTemplateSpec,
  derivedRequirements: Partial<Record<CombatAttribute, number>>,
  armorClassRanges: BaseEquipmentArmorClassRange[] | null
) {
  const template = assembleTemplateOfType(spec, armorClassRanges);

  template.levelRange = spec.levelRange;
  template.maxDurability = spec.maxDurability;
  // the workbook's own columns are manual overrides, so they win per attribute over what a study
  // derived. a blank cell leaves no key and changes nothing
  template.requirements = { ...derivedRequirements, ...spec.requirements };
  template.possibleAffixes = spec.possibleAffixes;

  return template;
}

function assembleTemplateOfType(
  spec: EquipmentTemplateSpec,
  armorClassRanges: BaseEquipmentArmorClassRange[] | null
): EquipmentGenerationTemplate {
  const { baseItem } = spec;
  const name = describeBaseItem(baseItem);

  switch (baseItem.equipmentType) {
    case EquipmentType.OneHandedMeleeWeapon:
    case EquipmentType.TwoHandedMeleeWeapon:
    case EquipmentType.TwoHandedRangedWeapon: {
      const { damage, damageClassificationsCount } = spec;
      invariant(damage !== null, `weapon ${name} has no damage range`);
      const template = new WeaponGenerationTemplate(damage, spec.damageClassifications, baseItem);
      if (damageClassificationsCount !== null) {
        template.damageClassificationsCount = damageClassificationsCount;
      }
      return template;
    }
    case EquipmentType.BodyArmor:
    case EquipmentType.HeadGear: {
      const { armorCategory } = spec;
      const armorClassRange = getArmorClassRange(baseItem, armorClassRanges);
      invariant(armorCategory !== null, `armor ${name} has no armor category`);
      return new ArmorGenerationTemplate(armorClassRange, armorCategory, baseItem);
    }
    case EquipmentType.Shield: {
      const { shieldSize } = spec;
      const armorClassRange = getArmorClassRange(baseItem, armorClassRanges);
      invariant(shieldSize !== null, `shield ${name} has no size`);
      return new ShieldGenerationTemplate(armorClassRange, shieldSize, baseItem);
    }
    case EquipmentType.Ring:
    case EquipmentType.Amulet:
      return new EquipmentGenerationTemplate(baseItem);
  }
}

function getArmorClassRange(
  baseItem: EquipmentBaseItem,
  ranges: BaseEquipmentArmorClassRange[] | null
) {
  if (ranges === null) {
    return new NumberRange(0, 0);
  }
  const range = ranges.find(
    (candidate) =>
      candidate.baseItem.equipmentType === baseItem.equipmentType &&
      candidate.baseItem.baseItemType === baseItem.baseItemType
  );
  invariant(range !== undefined, `${describeBaseItem(baseItem)} has no base armor class range`);
  return new NumberRange(range.min, range.max);
}
