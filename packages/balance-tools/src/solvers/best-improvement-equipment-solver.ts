import {
  AdventuringParty,
  Combatant,
  CombatantId,
  EntityId,
  Equipment,
  EquipmentSlotId,
  EquipmentSlotType,
  invariant,
  iterateNumericEnum,
  throwIfLoopLimitReached,
} from "@speed-dungeon/common";
import { GoalPerformance } from "../goal-performance-checkers/index.ts";
import { SimulatedRunCharacterProfile } from "../simulated-dungeon-runs/simulated-run-characters/index.ts";
import { PerformanceComparison } from "../goal-performance-checkers/goal-performance.ts";

export class BestImprovementEquipmentSolver {
  private currentPerformanceByCharacter = new Map<CombatantId, GoalPerformance>();
  private _equipmentMissedByChecker: Equipment[] = [];

  constructor(
    private party: AdventuringParty,
    private characterProfilesById: Map<EntityId, SimulatedRunCharacterProfile>
  ) {}

  solve() {
    this.dropAllCharacterItemsOnGround({ includeEquipped: false });

    const { combatantManager, dungeonExplorationManager } = this.party;

    this.characterProfilesById.entries().forEach(([characterId, characterProfile]) => {
      const combatant = combatantManager.requireCombatantById(characterId);
      const { goalPerformanceChecker } = characterProfile;
      const currentGoalPerformance = goalPerformanceChecker.checkPerformance(
        combatant,
        characterProfile,
        dungeonExplorationManager.getCurrentFloor()
      );

      this.currentPerformanceByCharacter.set(combatant.getEntityId(), currentGoalPerformance);
    });

    // important that MainHand appears in the enum listing before offhand since
    // we want to prioritize mainhand upgrades over offhand upgrades. If offhand goes
    // first, then later a 2h weapon displaces an offhand shield, that shield will never
    // be re-checked. As it is, mainhand goes first so if an offhand displaces a 2h weapon
    // it will not be re-checked.
    for (const slotId of iterateNumericEnum(EquipmentSlotId)) {
      const partyEquipment = this.party.currentRoom.inventory.equipment;
      const compatibleItems = Equipment.groupBySlotIdCompatibility(partyEquipment)[slotId];
      let candidates = compatibleItems;
      let loopSafetyCounter = 0;
      while (candidates.size > 0) {
        throwIfLoopLimitReached(loopSafetyCounter++, "best improvement solver safety limit");
        candidates = this.assignImprovingEquipment(candidates, slotId);
      }
    }

    // anything left on the ground can be considered unused and deleted
    const unusedEquipment = [...this.party.currentRoom.inventory.equipment];
    this.party.currentRoom.inventory.deleteAllItems();

    const scoreByCharacter = new Map<CombatantId, number>();
    for (const [combatantId, performance] of this.currentPerformanceByCharacter) {
      scoreByCharacter.set(combatantId, performance.score);
    }

    return { performanceByCharacter: scoreByCharacter, unusedEquipment };
  }

  private getBaselinePerformance(combatant: Combatant) {
    const cached = this.currentPerformanceByCharacter.get(combatant.getEntityId());
    if (cached !== undefined) {
      return cached;
    }
    const currentFloor = this.party.dungeonExplorationManager.getCurrentFloor();

    const characterProfile = this.requireCharacterProfile(combatant.getEntityId());
    const performance = characterProfile.goalPerformanceChecker.checkPerformance(
      combatant,
      characterProfile,
      currentFloor
    );
    this.currentPerformanceByCharacter.set(combatant.getEntityId(), performance);
    return performance;
  }

  private dropAllCharacterItemsOnGround(options: { includeEquipped: boolean }) {
    for (const combatant of this.party.combatantManager.getPartyMemberCharacters()) {
      if (options.includeEquipped) {
        combatant.getEquipmentOption().unequipAll();
      }
      combatant.requireInventory().dropAll(this.party);
    }
  }

  private allCompatibleSlotsAlreadyProcessed(equipment: Equipment, slotId: EquipmentSlotId) {
    const { compatibleSlotIds } = equipment.getCompatibleSlots();
    return Object.values(compatibleSlotIds).every((compatibleSlotId) => compatibleSlotId < slotId);
  }

  private tryOnEquipment(
    combatant: Combatant,
    equipmentToCheck: Equipment,
    slotId: EquipmentSlotId,
    shouldEquipToAltSlot: boolean
  ) {
    const combatantProperties = combatant.getCombatantProperties();
    const combatantEquipment = combatantProperties.equipment;
    const roomInventory = this.party.currentRoom.inventory;

    const characterProfile = this.requireCharacterProfile(combatant.getEntityId());

    const { equipmentType } = equipmentToCheck.equipmentBaseItemProperties;
    if (!characterProfile.wouldConsiderWearingEquipmentTypeInSlot(equipmentType, slotId)) {
      return null;
    }

    const performanceBefore = this.getBaselinePerformance(combatant);

    const displaced = combatantEquipment.equipItemFromGround(
      equipmentToCheck.getEntityId(),
      roomInventory,
      shouldEquipToAltSlot
    );

    // use the checker directly, not the maybe-cached value
    const currentFloor = this.party.dungeonExplorationManager.getCurrentFloor();
    const performanceAfter = characterProfile.goalPerformanceChecker.checkPerformance(
      combatant,
      characterProfile,
      currentFloor
    );

    const comparison = PerformanceComparison.between(performanceBefore, performanceAfter);

    // undoing a hypothetical, so each item goes straight back to the slot it came out of rather
    // than through equipItem. requirements are checked against current *total* attributes, which
    // include worn gear, so re-equipping one at a time can find an item unwearable partway through
    // the restore even though the character was wearing all of them a moment ago
    combatantEquipment.unequipSlots([slotId]);
    for (const { equipmentId, fromSlotId } of displaced.unequipped) {
      const displacedEquipment = combatantProperties.inventory.removeExpectedEquipment(equipmentId);
      combatantEquipment.putEquipmentInSlot(displacedEquipment, fromSlotId);
    }
    combatantProperties.inventory.dropAll(this.party);

    return { performanceAfter, comparison };
  }

  private comparePerformanceWithEquipment(
    equipmentToCheck: Equipment,
    slotId: EquipmentSlotId,
    shouldEquipToAltSlot: boolean
  ) {
    const { combatantManager } = this.party;
    const comparisonByCharacter = new Map<
      CombatantId,
      { comparison: PerformanceComparison; total: GoalPerformance }
    >();

    for (const combatant of combatantManager.getPartyMemberCharacters()) {
      const combatantProperties = combatant.getCombatantProperties();
      const combatantEquipment = combatantProperties.equipment;

      if (!combatantEquipment.canEquip(equipmentToCheck).allowed) {
        continue;
      }

      const tried = this.tryOnEquipment(combatant, equipmentToCheck, slotId, shouldEquipToAltSlot);

      const specialtyWouldNotConsiderIt = tried === null;
      if (specialtyWouldNotConsiderIt) {
        continue;
      }

      comparisonByCharacter.set(combatant.getEntityId(), {
        comparison: tried.comparison,
        total: tried.performanceAfter,
      });
    }

    return comparisonByCharacter;
  }

  private getMostImprovedCombatant(
    comparisonByCharacter: Map<
      CombatantId,
      { comparison: PerformanceComparison; total: GoalPerformance }
    >
  ) {
    let characterIdMostImproved: CombatantId | undefined = undefined;
    let bestComparison: PerformanceComparison | undefined = undefined;
    for (const [combatantId, { comparison }] of comparisonByCharacter) {
      if (!comparison.isImprovement()) {
        continue;
      }
      if (bestComparison === undefined || comparison.beats(bestComparison)) {
        bestComparison = comparison;
        characterIdMostImproved = combatantId;
      }
    }

    return characterIdMostImproved;
  }

  private assignImprovingEquipment(candidates: Set<Equipment>, slotId: EquipmentSlotId) {
    const { combatantManager } = this.party;
    const roomInventory = this.party.currentRoom.inventory;
    const displacedEquipmentFromAssignments = new Set<Equipment>();

    for (const equipmentToCheck of candidates) {
      invariant(
        equipmentToCheck.isCompatibleWithSlotId(slotId),
        "expected a candidate compatible with the slot being filled"
      );
      const { compatibleSlotIds } = equipmentToCheck.getCompatibleSlots();
      const shouldEquipToAltSlot = compatibleSlotIds.alternate === slotId;

      const comparisonByCharacter = this.comparePerformanceWithEquipment(
        equipmentToCheck,
        slotId,
        shouldEquipToAltSlot
      );

      // give the item to character who's goal performance increased the most
      const characterIdMostImproved = this.getMostImprovedCombatant(comparisonByCharacter);

      const noCombatantWouldBenefit = characterIdMostImproved === undefined;
      if (noCombatantWouldBenefit) {
        continue;
      }

      const characterNewPerformance = comparisonByCharacter.get(characterIdMostImproved);
      invariant(characterNewPerformance !== undefined);

      const combatantReceiving = combatantManager.requireCombatantById(characterIdMostImproved);
      this.currentPerformanceByCharacter.set(
        combatantReceiving.getEntityId(),
        characterNewPerformance.total
      );
      // equip the item
      const displaced = combatantReceiving
        .getEquipmentOption()
        .equipItemFromGround(equipmentToCheck.getEntityId(), roomInventory, shouldEquipToAltSlot);

      // place displaced items back in pool for testing
      this.dropAllCharacterItemsOnGround({ includeEquipped: false });
      for (const { equipmentId } of displaced.unequipped) {
        const displacedEquipment = roomInventory.requireItem(equipmentId);
        invariant(displacedEquipment instanceof Equipment);
        // items belonging to another slot are left in the room for that slot's pass.
        // this means if a 2h weapon is displaced by equiping to the offhand slot it will be
        // missed by the checker.
        if (displacedEquipment.isCompatibleWithSlotId(slotId)) {
          displacedEquipmentFromAssignments.add(displacedEquipment);
        } else if (this.allCompatibleSlotsAlreadyProcessed(displacedEquipment, slotId)) {
          this._equipmentMissedByChecker.push(displacedEquipment);
        }
      }
    }

    return displacedEquipmentFromAssignments;
  }

  get equipmentMissedByChecker() {
    return this._equipmentMissedByChecker;
  }

  static getCombatantGroupEquipmentCapacities(combatants: Combatant[]) {
    const totals: Record<EquipmentSlotType, number> = {
      [EquipmentSlotType.Head]: 0,
      [EquipmentSlotType.Body]: 0,
      [EquipmentSlotType.Finger]: 0,
      [EquipmentSlotType.Neck]: 0,
      [EquipmentSlotType.MainHand]: 0,
      [EquipmentSlotType.OffHand]: 0,
    };

    for (const combatant of combatants) {
      for (const [_slotId, slot] of combatant.getEquipmentOption().getAllActiveSlots()) {
        totals[slot.type] += 1;
      }
    }

    return totals;
  }

  private requireCharacterProfile(entityId: EntityId) {
    const profileOption = this.characterProfilesById.get(entityId);
    invariant(profileOption !== undefined);
    return profileOption;
  }
}
