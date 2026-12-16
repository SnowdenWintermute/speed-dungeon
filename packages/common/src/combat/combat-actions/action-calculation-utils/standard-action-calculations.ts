import { CombatAttribute } from "../../../combatants/attributes/index.js";
import { IActionUser } from "../../../action-user-context/action-user.js";

export function getStandardActionCritChance(actionUser: IActionUser) {
  return actionUser.getTotalAttributes()[CombatAttribute.CritChance] || 0;
}

export function getStandardActionCritMultiplier(actionUser: IActionUser) {
  const asPercentage = actionUser.getTotalAttributes()[CombatAttribute.CritMultiplier] || 0;
  return asPercentage / 100;
}

export function getStandardActionArmorPenetration(user: IActionUser) {
  const userAttributes = user.getTotalAttributes();
  const userArmorPen = userAttributes[CombatAttribute.ArmorPenetration] || 0;

  return userArmorPen;
}
