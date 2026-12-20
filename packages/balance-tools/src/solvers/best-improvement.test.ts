import {
  AdventuringParty,
  Combatant,
  CombatantClass,
  CombatAttribute,
  Equipment,
  EquipmentSlotId,
  getEquipmentTemplateCatalog,
  IdGeneratorSequential,
  invariant,
  MONSTER_EVASION_BY_FLOOR,
} from "@speed-dungeon/common";
import { BestImprovementEquipmentSolver } from "./best-improvement.ts";
import { EquipmentSolverTestItems, totalTechnique } from "./equipment-solver-test-items.ts";
import { AnalysisCharacterSpecification } from "../analysis-subjects/analysis-character-specification.ts";
import { CharacterWeaponSpecialty } from "../analysis-subjects/character-weapon-specialty.ts";
import { ALLOCATED_TOWARD_GOAL } from "../analysis-subjects/attribute-source.ts";
import { AnalysisPartyBuilder } from "../analysis-runs/analysis-party-builder.ts";
import { AnalysisSubjects } from "../analysis-runs/analysis-subjects.ts";
import { GoalPerformanceChecker } from "../goal-performance-checkers/index.ts";
import { GoalPerformanceCheckerConstructor } from "../goal-performance-checkers/constructors.ts";
import { AnalysisGoal } from "../goal-performance-checkers/analysis-goal.ts";

const PARTY_CHARACTER_COUNT = 2;
const FINGER_SLOT_IDS = [EquipmentSlotId.FingerMain, EquipmentSlotId.FingerAlternate];

const techniqueChecker: GoalPerformanceChecker = {
  allocatableAttributes: [CombatAttribute.Technique],
  equipmentScoreAxes: [totalTechnique],
  checkPerformance: (combatant: Combatant) =>
    combatant.getTotalAttributes()[CombatAttribute.Technique] ?? 0,
};

/** every goal scores technique, so the solver is exercised without an attribute formula in the way */
const constructTechniqueChecker: GoalPerformanceCheckerConstructor = () => techniqueChecker;

class BestImprovementFixture {
  private idGenerator = new IdGeneratorSequential({ saveHistory: false });
  private party: AdventuringParty;
  private solver: BestImprovementEquipmentSolver;
  readonly items = new EquipmentSolverTestItems(this.idGenerator);

  constructor() {
    const characterSpecs = [];
    for (let i = 0; i < PARTY_CHARACTER_COUNT; i += 1) {
      characterSpecs.push(
        new AnalysisCharacterSpecification(
          "character 1",
          {
            mainClass: CombatantClass.Warrior,
            supportClass: CombatantClass.Rogue,
            weaponSpecialty: CharacterWeaponSpecialty.TwoHandedMelee,
          },
          AnalysisGoal.TotalAccuracy,
          ALLOCATED_TOWARD_GOAL
        )
      );
    }

    const { party, analysisSpecsByCombatantId } = new AnalysisPartyBuilder(
      getEquipmentTemplateCatalog()
    ).build(characterSpecs);
    const analysisSubjects = new AnalysisSubjects(
      analysisSpecsByCombatantId,
      constructTechniqueChecker,
      { evasionByFloor: MONSTER_EVASION_BY_FLOOR, armorClassByFloor: null }
    );

    this.party = party;

    this.solver = new BestImprovementEquipmentSolver(this.party, analysisSubjects);
  }

  dropInRoom(equipment: Equipment) {
    this.party.currentRoom.inventory.insertItem(equipment);

    return equipment;
  }

  equipToCharacter(characterIndex: number, equipment: Equipment, slotId: EquipmentSlotId) {
    const character = this.party.combatantManager.getPartyMemberCharacters()[characterIndex];
    invariant(character !== undefined, "expected a character at the passed index");
    character.getEquipmentOption().putEquipmentInSlot(equipment, slotId);

    return equipment;
  }

  solve() {
    return this.solver.solve();
  }

  getEquipmentInFingerSlots() {
    return this.party.combatantManager
      .getPartyMemberCharacters()
      .flatMap((character) =>
        FINGER_SLOT_IDS.map((slotId) => character.getEquipmentOption().getEquipmentInSlot(slotId))
      );
  }

  getEquippedFingerSlotItems() {
    return this.getEquipmentInFingerSlots().filter((equipment) => equipment !== null);
  }
}

describe("best improvement equipment solver", () => {
  it("equips rings in alternate finger slots after filling main finger slots", () => {
    const fixture = new BestImprovementFixture();
    // one ring per finger slot in the party, each an improvement over an empty slot
    const rings = [8, 6, 4, 2].map((technique) =>
      fixture.dropInRoom(fixture.items.techniqueRing(technique))
    );

    fixture.solve();

    const equipped = new Set(fixture.getEquipmentInFingerSlots());
    for (const ring of rings) {
      expect(equipped.has(ring)).toBe(true);
    }
  });

  it("leaves equipped gear in place when a dropped item improves no one", () => {
    const fixture = new BestImprovementFixture();
    const startingRings = [
      fixture.equipToCharacter(0, fixture.items.techniqueRing(8), EquipmentSlotId.FingerMain),
      fixture.equipToCharacter(0, fixture.items.techniqueRing(7), EquipmentSlotId.FingerAlternate),
      fixture.equipToCharacter(1, fixture.items.techniqueRing(6), EquipmentSlotId.FingerMain),
      fixture.equipToCharacter(1, fixture.items.techniqueRing(5), EquipmentSlotId.FingerAlternate),
    ];
    const unimprovingRing = fixture.dropInRoom(fixture.items.techniqueRing(4));

    const { unusedEquipment } = fixture.solve();

    const equipped = new Set(fixture.getEquippedFingerSlotItems());
    for (const ring of startingRings) {
      expect(equipped.has(ring)).toBe(true);
    }
    expect(unusedEquipment).toHaveLength(1);
    expect(unusedEquipment).toContain(unimprovingRing);
  });

  it("displaces a worn ring for a better one and reports the displaced ring as unused", () => {
    const fixture = new BestImprovementFixture();
    const startingRings = [
      fixture.equipToCharacter(0, fixture.items.techniqueRing(2), EquipmentSlotId.FingerMain),
      fixture.equipToCharacter(0, fixture.items.techniqueRing(2), EquipmentSlotId.FingerAlternate),
      fixture.equipToCharacter(1, fixture.items.techniqueRing(2), EquipmentSlotId.FingerMain),
      fixture.equipToCharacter(1, fixture.items.techniqueRing(2), EquipmentSlotId.FingerAlternate),
    ];
    const upgrade = fixture.dropInRoom(fixture.items.techniqueRing(9));

    const { unusedEquipment } = fixture.solve();

    const equipped = new Set(fixture.getEquippedFingerSlotItems());
    expect(equipped.has(upgrade)).toBe(true);
    expect(equipped.size).toBe(startingRings.length);

    const displacedRings = startingRings.filter((ring) => !equipped.has(ring));
    expect(displacedRings).toHaveLength(1);
    expect(unusedEquipment).toEqual(displacedRings);
  });
});
