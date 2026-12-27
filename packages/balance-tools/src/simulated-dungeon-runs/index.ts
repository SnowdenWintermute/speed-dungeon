// - define the desired output data, a "RunReport"
// - define party's characters
//   - main and support classes
//   - archetypes (bow user, spell caster, shield user, 2h user)
//   - goal performance checkers for each character, because in a party with
//     a bow user and a spell caster where we are trying to figure out best
//     equipment for average damage on target dummies, the bow user will check
//     the goal with their attack damage and the spell caster will use a spell
// - for each floor
//   - for each room
//   - do what needs to be done to update the report

import {
  AdventuringParty,
  AffixGenerator,
  BaseEquipmentArmorClassRange,
  BaseItemAttributeRequirement,
  CharacterControlScheme,
  DefaultCharacterCreationPolicy,
  DungeonGenerationPolicy,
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
} from "@speed-dungeon/common";
import { SimulatedRunCharacterProfile } from "./simulated-run-characters/index.ts";
import { BattleRewardsCalculator } from "@speed-dungeon/common";

export abstract class SimulatedDungeonRun<TRunReport> {
  private idGenerator = new IdGeneratorRandom({ saveHistory: false });
  protected game: SpeedDungeonGame;
  protected party: AdventuringParty;
  private rngPolicy = RandomNumberGenerationPolicyFactory.allRandomPolicy();
  private affixGenerator = new AffixGenerator(this.rngPolicy);
  private equipmentRandomizer = new EquipmentRandomizer(this.rngPolicy, this.affixGenerator);
  private itemBuilder: ItemBuilder;
  private characterCreationPolicy: DefaultCharacterCreationPolicy;
  protected characterProfilesById = new Map<EntityId, SimulatedRunCharacterProfile>();
  protected dungeonGenerationPolicy: DungeonGenerationPolicy;
  protected battleRewardsCalculator: BattleRewardsCalculator;

  abstract simulateRun(): TRunReport;

  constructor(
    equipmentRequirments: BaseItemAttributeRequirement[],
    baseArmorClassValueRanges: BaseEquipmentArmorClassRange[] | null,
    characterProfiles: SimulatedRunCharacterProfile[]
  ) {
    const equipmentTemplateCatalog = new EquipmentTemplateCatalog(
      EQUIPMENT_TEMPLATE_SPECS,
      equipmentRequirments,
      baseArmorClassValueRanges
    );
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
      const { name, mainClass, supportClassOption } = characterProfile;
      const characterWithPets = this.characterCreationPolicy.createCharacter(
        name,
        mainClass,
        player.username
      );
      const { combatant, pets } = characterWithPets;
      if (supportClassOption !== undefined) {
        combatant
          .getCombatantProperties()
          .classProgressionProperties.setSupportClass(supportClassOption, 0);
      }

      this.game.addCharacterToParty(this.party, player, combatant, pets);
      this.characterProfilesById.set(combatant.getEntityId(), characterProfile);
    }
  }
}
