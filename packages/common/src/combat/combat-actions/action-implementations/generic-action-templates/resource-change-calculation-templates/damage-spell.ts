import { IActionUser } from "../../../../../action-user-context/action-user.js";
import { CombatAttribute } from "../../../../../combatants/attributes/index.js";
import { CombatantProperties } from "../../../../../combatants/combatant-properties.js";
import { NumberRange } from "../../../../../primatives/number-range.js";
import { addCombatantLevelScaledAttributeToRange } from "../../../../action-results/action-hit-outcome-calculation/add-combatant-level-scaled-attribute-to-range.js";
import {
  ResourceChangeSource,
  ResourceChangeSourceCategory,
  ResourceChangeSourceConfig,
} from "../../../../hp-change-source-types.js";
import { KineticDamageType } from "../../../../kinetic-damage-types.js";
import { MagicalElement } from "../../../../magical-elements.js";
import {
  CombatActionHitOutcomeProperties,
  CombatActionResource,
} from "../../../combat-action-hit-outcome-properties.js";
import { CombatActionResourceChangeProperties } from "../../../combat-action-resource-change-properties.js";

export function damageSpellResourceChangeCalculatorFactory(
  spellLevelHpChangeValueModifier: number,
  magicalElementOption: null | MagicalElement,
  kineticDamageTypeOption: null | KineticDamageType
) {
  return {
    [CombatActionResource.HitPoints]: (
      user: IActionUser,
      hitOutcomeProperties: CombatActionHitOutcomeProperties,
      actionRank: number,
      primaryTargetCombatantProperties: CombatantProperties
    ) => {
      const userTotalAttributes = user.getTotalAttributes();

      const hpChangeSourceConfig: ResourceChangeSourceConfig = {
        category: ResourceChangeSourceCategory.Magical,
        kineticDamageTypeOption,
        isHealing: false,
        elementOption: magicalElementOption,
        lifestealPercentage: null,
      };

      const baseValues = new NumberRange(4, 8);

      const userLevel = user.getLevel();

      // just get some extra damage for combatant level
      baseValues.add(userLevel - 1);

      baseValues.mult(1 + spellLevelHpChangeValueModifier * (actionRank - 1));

      baseValues.add(userTotalAttributes[CombatAttribute.FlatDamageModifier] || 0);

      // get greater benefits from a certain attribute the higher level a combatant is
      addCombatantLevelScaledAttributeToRange({
        range: baseValues,
        userTotalAttributes,
        userLevel,
        attribute: CombatAttribute.SpellPower,
        normalizedAttributeScalingByCombatantLevel: 1,
      });

      const resourceChangeSource = new ResourceChangeSource(hpChangeSourceConfig);
      const hpChangeProperties: CombatActionResourceChangeProperties = {
        resourceChangeSource,
        baseValues,
      };

      baseValues.floor(1);

      return hpChangeProperties;
    },
  };
}
