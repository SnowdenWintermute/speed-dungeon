import { CombatAttribute } from "../attributes/index.js";
import { CombatantBuilder } from "../combatant-builder.js";
import { MonsterType } from "../attributes/attribute-table-dependencies.js";
import { IdGeneratorRandom } from "../../utility-classes/index.js";
import { invariant } from "../../utils/index.js";
import { FloorNumber } from "../../aliases.js";

export interface TargetDummyOptions {
  evasionByFloor: Record<FloorNumber, number> | null; // null = no evasion
  armorClassByFloor: Record<FloorNumber, number> | null; // null = unarmored
}

export class TargetDummyFactory {
  private idGenerator = new IdGeneratorRandom({ saveHistory: false });

  constructor(private options: TargetDummyOptions) {}

  private getEvasionOnFloor(floor: number) {
    const { evasionByFloor } = this.options;
    if (evasionByFloor === null) {
      return 0;
    }
    const evasion = evasionByFloor[floor];
    invariant(evasion !== undefined, `no monster evasion provided for floor ${floor}`);
    return evasion;
  }

  private getArmorClassOnFloor(floor: number) {
    const { armorClassByFloor } = this.options;
    if (armorClassByFloor === null) {
      return 0;
    }
    const armorClass = armorClassByFloor[floor];
    invariant(armorClass !== undefined, `no monster armor class provided for floor ${floor}`);
    return armorClass;
  }

  createOnFloor(floor: number) {
    const combatant = CombatantBuilder.monster(MonsterType.Net)
      .explicitAttributes()
      .attribute(CombatAttribute.Hp, 10000)
      .name("Target Dummy")
      .build(this.idGenerator);

    const { attributeProperties } = combatant.getCombatantProperties();
    attributeProperties.setSpeccedAttributeValue(
      CombatAttribute.Evasion,
      this.getEvasionOnFloor(floor)
    );

    attributeProperties.setSpeccedAttributeValue(
      CombatAttribute.ArmorClass,
      this.getArmorClassOnFloor(floor)
    );

    return combatant;
  }
}
