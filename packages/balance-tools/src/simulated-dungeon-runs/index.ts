import {
  AdventuringParty,
  AffixGenerator,
  BaseEquipmentArmorClassRange,
  BaseItemAttributeRequirement,
  CharacterControlScheme,
  ClassProgressionProperties,
  DEEPEST_FLOOR,
  DefaultCharacterCreationPolicy,
  DungeonGenerationPolicy,
  DungeonRoomType,
  EntityId,
  EQUIPMENT_TEMPLATE_SPECS,
  EquipmentRandomizer,
  EquipmentTemplateCatalog,
  GameId,
  GameMode,
  GameName,
  IdGeneratorRandom,
  ItemBuilder,
  LootGenerator,
  PartyId,
  RandomDungeonGenerationPolicy,
  RandomNumberGenerationPolicyFactory,
  SpeedDungeonGame,
  SpeedDungeonPlayer,
  Username,
  BattleRewardsCalculator,
  NormalizedPercentage,
} from "@speed-dungeon/common";
import { SimulatedRunCharacterProfile } from "./simulated-run-characters/index.ts";
import { BestImprovementAttributeAllocationSolver } from "../solvers/best-improvement-attribute-allocation.ts";
import { BestImprovementEquipmentSolver } from "../solvers/best-improvement-equipment-solver.ts";
import { ScaledAffixGenerator } from "./scaled-affix-generator.ts";
import { SimulatedDungeonRunReporter } from "./run-reporter.ts";

export class SimulatedDungeonRun<TRunReport> {
  private idGenerator = new IdGeneratorRandom({ saveHistory: false });
  protected game: SpeedDungeonGame;
  protected party: AdventuringParty;
  private rngPolicy = RandomNumberGenerationPolicyFactory.allRandomPolicy();
  private affixGenerator: AffixGenerator;
  private equipmentRandomizer: EquipmentRandomizer;
  private itemBuilder: ItemBuilder;
  private characterCreationPolicy: DefaultCharacterCreationPolicy;
  protected characterProfilesById = new Map<EntityId, SimulatedRunCharacterProfile>();
  protected dungeonGenerationPolicy: DungeonGenerationPolicy;
  protected battleRewardsCalculator: BattleRewardsCalculator;

  constructor(
    equipmentRequirments: BaseItemAttributeRequirement[],
    baseArmorClassValueRanges: BaseEquipmentArmorClassRange[] | null,
    characterProfiles: SimulatedRunCharacterProfile[],
    private allocationIntensityTowardGoals: NormalizedPercentage,
    private runReporter: SimulatedDungeonRunReporter<TRunReport>
  ) {
    const equipmentTemplateCatalog = new EquipmentTemplateCatalog(
      EQUIPMENT_TEMPLATE_SPECS,
      equipmentRequirments,
      baseArmorClassValueRanges
    );
    this.affixGenerator = new ScaledAffixGenerator(this.rngPolicy, allocationIntensityTowardGoals);
    this.equipmentRandomizer = new EquipmentRandomizer(this.rngPolicy, this.affixGenerator);
    this.itemBuilder = new ItemBuilder(this.equipmentRandomizer, equipmentTemplateCatalog);

    this.characterCreationPolicy = new DefaultCharacterCreationPolicy(
      this.idGenerator,
      this.itemBuilder,
      this.rngPolicy
    );

    this.dungeonGenerationPolicy = new RandomDungeonGenerationPolicy(
      this.idGenerator,
      this.itemBuilder,
      this.rngPolicy
    );

    this.battleRewardsCalculator = new BattleRewardsCalculator(
      new LootGenerator(
        this.itemBuilder,
        this.idGenerator,
        equipmentTemplateCatalog,
        this.rngPolicy
      )
    );

    const gameId = this.idGenerator.generate() as GameId;
    this.game = new SpeedDungeonGame(
      gameId,
      `simulated-run-${gameId}` as GameName,
      GameMode.UnrankedRace,
      CharacterControlScheme.Captain
    );

    const partyId = this.idGenerator.generate() as PartyId;
    this.party = AdventuringParty.createInitialized(partyId, `simulated-party-${partyId}`);
    this.game.addParty(this.party);

    const player = new SpeedDungeonPlayer("simulated-player" as Username, 0);
    this.game.addPlayer(player);

    for (const characterProfile of characterProfiles) {
      const { characterName, mainClass, supportClassOption } = characterProfile;
      const characterWithPets = this.characterCreationPolicy.createCharacter(
        characterName,
        mainClass,
        player.username
      );
      const { combatant, pets } = characterWithPets;
      if (supportClassOption !== null) {
        combatant
          .getCombatantProperties()
          .classProgressionProperties.setSupportClass(supportClassOption, 0);
      }

      this.game.addCharacterToParty(this.party, player, combatant, pets);
      this.characterProfilesById.set(combatant.getEntityId(), characterProfile);
    }
  }

  simulateRun(): TRunReport {
    const { dungeonExplorationManager } = this.party;

    // generate the unexplored room types and monster palettes for floor 1
    dungeonExplorationManager.enterNewFloor(this.dungeonGenerationPolicy, false, {
      isDescending: false,
    });

    for (
      let currentFloor = dungeonExplorationManager.getCurrentFloor();
      currentFloor <= DEEPEST_FLOOR;
      currentFloor += 1
    ) {
      while (dungeonExplorationManager.unexploredRoomsExistOnCurrentFloor()) {
        const currentRoomType = dungeonExplorationManager.popNextUnexploredRoomType();
        dungeonExplorationManager.incrementExploredRoomsTrackers();
        const monsterRoomTypes = [DungeonRoomType.MonsterLair, DungeonRoomType.BossLair];
        if (!monsterRoomTypes.includes(currentRoomType)) {
          continue;
        }
        this.gainRewardsFromAssumedBattleVictory(currentRoomType, currentFloor);
        this.runReporter.updateAfterBattleRewards(this.party, this.characterProfilesById);
        this.allocateDiscretionaryPointsTowardGoals();
        new BestImprovementEquipmentSolver(this.party, this.characterProfilesById).solve();
        this.runReporter.updateAfterAllocations(this.party, this.characterProfilesById);
      }

      dungeonExplorationManager.incrementCurrentFloor();
      dungeonExplorationManager.clearRoomsExploredOnCurrentFloorCount();
      dungeonExplorationManager.enterNewFloor(this.dungeonGenerationPolicy, false, {
        isDescending: true,
      });
    }

    return this.runReporter.assembleReport();
  }

  private gainRewardsFromAssumedBattleVictory(currentRoomType: DungeonRoomType, floor: number) {
    const { dungeonExplorationManager, combatantManager } = this.party;
    const floorMonsterTypePalette = dungeonExplorationManager.getCurrentFloorPalette();
    const floorBossOption = dungeonExplorationManager.getCurrentFloorBoss();

    const monsterTypesInRoom = this.dungeonGenerationPolicy.generateRoomMonsterTypes(
      floorMonsterTypePalette,
      floorBossOption,
      currentRoomType
    );
    const { equipment } = this.battleRewardsCalculator.generateVictoryLoot(
      floor,
      monsterTypesInRoom
    );
    this.party.currentRoom.inventory.insertItems(equipment);
    const experiencePointChanges = this.battleRewardsCalculator.generateExperiencePoints(
      combatantManager.getPartyMemberCombatants(),
      monsterTypesInRoom.map((monsterType) => {
        return { monsterType, level: floor };
      })
    );
    combatantManager.applyExperiencePointChanges(experiencePointChanges);
    this.battleRewardsCalculator.awardLevelups(combatantManager);

    for (const character of combatantManager.getPartyMemberCharacters()) {
      const { classProgressionProperties } = character.getCombatantProperties();
      const supportClassOption = classProgressionProperties.getSupportClassOption();
      const mainClassLevel = classProgressionProperties.getMainClass().level;
      if (supportClassOption !== null) {
        while (
          supportClassOption.level < ClassProgressionProperties.maxSupportClassLevel(mainClassLevel)
        ) {
          classProgressionProperties.incrementSupportClassLevel(supportClassOption.combatantClass);
        }
      }
    }
  }

  // @TODO - move into solver like how equipment solver does it for the whole party
  private allocateDiscretionaryPointsTowardGoals() {
    const { dungeonExplorationManager, combatantManager } = this.party;
    const currentFloor = dungeonExplorationManager.getCurrentFloor();
    this.characterProfilesById.entries().forEach(([characterId, characterProfile]) => {
      const combatant = combatantManager.requireCombatantById(characterId);
      const { goalPerformanceChecker } = characterProfile;
      const attributeSolver = new BestImprovementAttributeAllocationSolver(
        combatant,
        () => goalPerformanceChecker.checkPerformance(combatant, characterProfile, currentFloor),
        characterProfile.allocatableAttributes,
        this.allocationIntensityTowardGoals
      );
      attributeSolver.allocateDiscretionaryAttributesTowardsGoal();
    });
  }
}
