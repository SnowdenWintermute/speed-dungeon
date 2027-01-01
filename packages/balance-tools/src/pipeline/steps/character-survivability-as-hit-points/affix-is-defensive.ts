import { AffixType } from "@speed-dungeon/common";

export function affixIsDefensive(affixType: AffixType) {
  return [
    AffixType.Fitness,
    AffixType.Hp,
    AffixType.Evasion,
    AffixType.FlatArmorClass,
    AffixType.PercentArmorClass,
  ].includes(affixType);
}
