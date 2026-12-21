import { NormalizedPercentage } from "@speed-dungeon/common";

export function armorClassFromIncomingDamageAndPercentReduction(
  incomingDamage: number,
  percentReduction: NormalizedPercentage,
  armorClassScalingModifier: number
) {
  return (armorClassScalingModifier * incomingDamage * percentReduction) / (1 - percentReduction);
}
