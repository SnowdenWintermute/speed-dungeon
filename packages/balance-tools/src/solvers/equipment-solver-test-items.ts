import {
  Affix,
  AffixGenerator,
  AffixType,
  CombatAttribute,
  Equipment,
  EquipmentRandomizer,
  getEquipmentTemplateCatalog,
  IdGenerator,
  ItemBuilder,
  OneHandedMeleeWeapon,
  RandomNumberGenerationPolicyFactory,
  TwoHandedMeleeWeapon,
} from "@speed-dungeon/common";

export const totalTechnique = (equipment: Equipment) =>
  equipment.getAffixAttributeValue(AffixType.Technique, CombatAttribute.Technique);

export const totalStrength = (equipment: Equipment) =>
  equipment.getAffixAttributeValue(AffixType.Strength, CombatAttribute.Strength);

export class EquipmentSolverTestItems {
  private itemBuilder: ItemBuilder;

  constructor(private idGenerator: IdGenerator) {
    const rngPolicy = RandomNumberGenerationPolicyFactory.allFixedPolicy(0);
    this.itemBuilder = new ItemBuilder(
      new EquipmentRandomizer(rngPolicy, new AffixGenerator(rngPolicy)),
      getEquipmentTemplateCatalog()
    );
  }

  private attributeAffix(attribute: CombatAttribute, value: number): Affix {
    return { combatAttributes: { [attribute]: value }, equipmentTraits: {}, tier: 1 };
  }

  techniqueRing(technique: number) {
    return this.itemBuilder
      .ring()
      .suffix(AffixType.Technique, this.attributeAffix(CombatAttribute.Technique, technique))
      .build(this.idGenerator);
  }

  strengthRing(strength: number) {
    return this.itemBuilder
      .ring()
      .suffix(AffixType.Strength, this.attributeAffix(CombatAttribute.Strength, strength))
      .build(this.idGenerator);
  }

  techniqueAndStrengthRing(technique: number, strength: number) {
    return this.itemBuilder
      .ring()
      .suffix(AffixType.Technique, this.attributeAffix(CombatAttribute.Technique, technique))
      .suffix(AffixType.Strength, this.attributeAffix(CombatAttribute.Strength, strength))
      .build(this.idGenerator);
  }

  techniqueShortSword(technique: number) {
    return this.itemBuilder
      .oneHandedMeleeWeapon(OneHandedMeleeWeapon.ShortSword)
      .suffix(AffixType.Technique, this.attributeAffix(CombatAttribute.Technique, technique))
      .build(this.idGenerator);
  }

  plainShortSword() {
    return this.itemBuilder
      .oneHandedMeleeWeapon(OneHandedMeleeWeapon.ShortSword)
      .build(this.idGenerator);
  }

  techniqueGreatAxe(technique: number) {
    return this.itemBuilder
      .twoHandedMeleeWeapon(TwoHandedMeleeWeapon.GreatAxe)
      .suffix(AffixType.Technique, this.attributeAffix(CombatAttribute.Technique, technique))
      .build(this.idGenerator);
  }
}
