import { BASE_SPELL_LEVEL_HP_CHANGE_VALUE_MODIFIER } from "../../../../app-consts.js";
import { CombatantConditionName } from "../../../../conditions/condition-names.js";
import { MagicalElement } from "../../../magical-elements.js";
import { CombatActionHitOutcomeProperties } from "../../combat-action-hit-outcome-properties.js";
import { FriendOrFoe } from "../../targeting-schemes-and-categories.js";
import {
  createHitOutcomeProperties,
  HIT_OUTCOME_PROPERTIES_TEMPLATE_GETTERS,
} from "../generic-action-templates/hit-outcome-properties-templates/index.js";
import { damageSpellResourceChangeCalculatorFactory } from "../generic-action-templates/resource-change-calculation-templates/damage-spell.js";

const hitOutcomeOverrides: Partial<CombatActionHitOutcomeProperties> = {};

hitOutcomeOverrides.resourceChangePropertiesGetters = damageSpellResourceChangeCalculatorFactory(
  BASE_SPELL_LEVEL_HP_CHANGE_VALUE_MODIFIER,
  MagicalElement.Fire,
  null
);

hitOutcomeOverrides.getAppliedConditions = (user, actionLevel) => {
  return [
    {
      name: CombatantConditionName.Burning,
      rank: actionLevel,
      stacks: actionLevel * 3,
      appliedBy: { entityProperties: user.getEntityProperties(), friendOrFoe: FriendOrFoe.Hostile },
    },
  ];
};

const base = HIT_OUTCOME_PROPERTIES_TEMPLATE_GETTERS.BASIC_SPELL;
export const FIRE_HIT_OUTCOME_PROPERTIES = createHitOutcomeProperties(base, hitOutcomeOverrides);
