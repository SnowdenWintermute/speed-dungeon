import Divider from "@speed-dungeon/ui/atoms/Divider";
import {
  CHARACTER_SHEET_FIRST_PAGE_ATTRIBUTES,
  CHARACTER_SHEET_SECOND_PAGE_ATTRIBUTES,
  COMBAT_ATTRIBUTE_STRINGS,
} from "@speed-dungeon/common";
import { CombatAttribute } from "@speed-dungeon/common";
import React, { useState } from "react";
import { AttributeListItem } from "./AttributeListItem";
import HpAndMp from "./HpAndMp";
import { CharacterSheetWeaponDamage } from "./CharacterSheetWeaponDamage";
import ElementalAffinitiesDisplay from "./ElementalAffinitiesDisplay";
import KineticAffinitiesDisplay from "./KineticAffinitiesDisplay";
import { observer } from "mobx-react-lite";
import { useCharacterSheetSubject } from "./character-sheet-subject-context";
import { CharacterSheetHeader } from "./CharacterSheetHeader";
import { ParryAndCounterattackChanceDisplay } from "./ParryAndCounterattackChanceDisplay";
import { HotkeyButton } from "@speed-dungeon/ui/atoms/HotkeyButton";

interface Props {
  widthOptionClass?: string;
  hideHeader?: boolean;
}

export const CharacterAttributes = observer(({ widthOptionClass, hideHeader }: Props) => {
  const subject = useCharacterSheetSubject();
  const { combatant } = subject;
  const { entityProperties, combatantProperties } = combatant;

  const allocateAttributePointOption = subject.getAttributeAllocationHandlerOption();

  const { attributeProperties } = combatantProperties;

  const hasUnspentAttributePoints = attributeProperties.getUnspentPoints() > 0;

  const isPlayerControlled = combatantProperties.controlledBy.isPlayerControlled();

  const shouldShowNumberOfUnspentAttributes =
    hasUnspentAttributePoints && isPlayerControlled && allocateAttributePointOption !== null;

  const totalAttributes = combatantProperties.attributeProperties.getTotalAttributes();
  const firstPageAttributesArray: [CombatAttribute, number][] = [];
  for (const attribute of CHARACTER_SHEET_FIRST_PAGE_ATTRIBUTES) {
    firstPageAttributesArray.push([attribute, totalAttributes[attribute]]);
  }

  const firstPageAttributeCount = firstPageAttributesArray.length;
  const halfNumberOfAttributes =
    firstPageAttributeCount % 2 === 0
      ? firstPageAttributeCount / 2
      : (firstPageAttributeCount - 1) / 2;

  const listItems = firstPageAttributesArray.map(([attribute, value]) => (
    <AttributeListItem
      key={attribute}
      attribute={attribute}
      value={value}
      combatantHasUnspentAttributePoints={hasUnspentAttributePoints}
      onAllocatePointOption={allocateAttributePointOption}
    />
  ));

  const [viewingOtherPage, setViewingOtherPage] = useState(false);

  return (
    <div
      className={`h-full ${widthOptionClass ? widthOptionClass : "w-[25.25rem]"} whitespace-nowrap`}
    >
      {!hideHeader && (
        <CharacterSheetHeader
          entityId={combatant.getEntityId()}
          name={entityProperties.name}
          combatantProperties={combatantProperties}
        />
      )}
      {!viewingOtherPage ? (
        <div className="">
          <div className="flex mb-1">
            {/*LEFT COLUMN*/}
            <ul className="list-none w-1/2 mr-1">
              {listItems.filter((_, i) => i < halfNumberOfAttributes)}
              {shouldShowNumberOfUnspentAttributes && (
                <li className="text-ffxipink flex justify-between">
                  <span>Unspent: </span>
                  <span>
                    <span>{attributeProperties.getUnspentPoints()}</span>
                  </span>
                </li>
              )}
            </ul>
            {/*RIGHT COLUMN*/}
            <ul className="list-none w-1/2 ml-1">
              {listItems.filter((_, i) => i >= halfNumberOfAttributes)}
            </ul>
          </div>
          <Divider extraStyles={"mr-2 ml-2 "} />
          <div className="flex w-full mb-1">
            <HpAndMp combatantProperties={combatantProperties} totalAttributes={totalAttributes} />
            <ParryAndCounterattackChanceDisplay
              combatantProperties={combatant.combatantProperties}
            />
          </div>

          <CharacterSheetWeaponDamage combatant={combatant} />
          <Divider extraStyles={"mr-2 ml-2 "} />
          <ElementalAffinitiesDisplay
            affinities={combatantProperties.mitigationProperties.getElementalAffinities()}
          />
          <KineticAffinitiesDisplay
            affinities={combatantProperties.mitigationProperties.getKineticImpactTypeAffinities()}
          />
        </div>
      ) : (
        <div>
          <ul>
            {CHARACTER_SHEET_SECOND_PAGE_ATTRIBUTES.map((attribute) => (
              <AttributeListItem
                key={attribute}
                attribute={attribute}
                value={totalAttributes[attribute]}
                combatantHasUnspentAttributePoints={hasUnspentAttributePoints}
                onAllocatePointOption={allocateAttributePointOption}
              />
            ))}
          </ul>
        </div>
      )}
      <div className="absolute bottom-2 right-2 z-10">
        <HotkeyButton
          className="border px-2 border-slate-400"
          onClick={() => setViewingOtherPage(!viewingOtherPage)}
        >
          More
        </HotkeyButton>
      </div>
    </div>
  );
});
