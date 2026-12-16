import { CombatActionHitOutcomeProperties } from "../../combat-action-hit-outcome-properties.js";
import { MagicalElement } from "../../../magical-elements.js";
import { createHitOutcomeProperties } from "../generic-action-templates/hit-outcome-properties-templates/index.js";
import cloneDeep from "lodash.clonedeep";
import { ICE_BOLT_PROJECTILE_HIT_OUTCOME_PROPERTIES } from "./ice-bolt-projectile-hit-outcome-properties.js";
import { damageSpellResourceChangeCalculatorFactory } from "../generic-action-templates/resource-change-calculation-templates/damage-spell.js";
import { BASE_SPELL_LEVEL_HP_CHANGE_VALUE_MODIFIER } from "../../../../app-consts.js";

const hitOutcomeOverrides: Partial<CombatActionHitOutcomeProperties> = {};

const base = cloneDeep(ICE_BOLT_PROJECTILE_HIT_OUTCOME_PROPERTIES);

hitOutcomeOverrides.resourceChangePropertiesGetters = damageSpellResourceChangeCalculatorFactory(
  BASE_SPELL_LEVEL_HP_CHANGE_VALUE_MODIFIER * 1.5,
  MagicalElement.Ice,
  null
);

export const ICE_BOLT_HIT_OUTCOME_PROPERTIES = createHitOutcomeProperties(
  () => base,
  hitOutcomeOverrides
);
