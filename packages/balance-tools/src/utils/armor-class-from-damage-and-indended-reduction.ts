import { ARMOR_CLASS_EQUATION_MODIFIER, NormalizedPercentage } from "@speed-dungeon/common";

export function armorClassFromIncomingDamageAndPercentReduction(
  incomingDamage: number,
  percentReduction: NormalizedPercentage
) {
  return (
    (ARMOR_CLASS_EQUATION_MODIFIER * incomingDamage * percentReduction) / (1 - percentReduction)
  );
}
