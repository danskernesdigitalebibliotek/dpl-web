import React, { useId } from "react";
import clsx from "clsx";
import {
  convertPostIdToFaustId,
  getManifestationsPids,
  getWorkPid
} from "../../core/utils/helpers/general";
import { WorkId } from "../../core/utils/types/ids";
import { AvailabilityLabels } from "../availability-label/availability-labels";
import ButtonFavourite from "../button-favourite/button-favourite";
import { Cover } from "../cover/cover";
import MaterialAvailabilityText from "./MaterialAvailabilityText/MaterialAvailabilityText";
import MaterialHeaderText from "./MaterialHeaderText";
import MaterialButtons from "./material-buttons/MaterialButtons";
import MaterialUnavailableNotice from "./MaterialUnavailableNotice/MaterialUnavailableNotice";
import MaterialPeriodical from "./periodical/MaterialPeriodical";
import { Work } from "../../core/utils/types/entities";
import { PeriodicalEdition } from "./periodical/helper";
import {
  getActionManifestations,
  getManifestationLanguageCode,
  getWorkTitle,
  MaterialTypeSelection,
  resolveSelectionButtonsType
} from "../../apps/material/helper";
import { isPeriodical, shouldShowMaterialAvailabilityText } from "./helper";
import { hasCorrectMaterialType } from "./material-buttons/helper";
import { ManifestationMaterialType } from "../../core/utils/types/material-type";
import { useAddFavorite } from "../button-favourite/useAddFavorite";
import { getAccessHelpText } from "./article-helpers";
import { useText } from "../../core/utils/text";

interface MaterialHeaderProps {
  wid: WorkId;
  work: Work;
  selection: MaterialTypeSelection;
  onSelectMaterialType: (materialType: string) => void;
  selectedPeriodical: PeriodicalEdition | null;
  selectPeriodicalHandler: (selectedPeriodical: PeriodicalEdition) => void;
  children: React.ReactNode;
  isGlobalMaterial: boolean;
  isAvailable: boolean | null;
  manifestationPickerSwitch?: React.ReactNode;
}

const MaterialHeader: React.FC<MaterialHeaderProps> = ({
  work: {
    creators,
    manifestations: { all: manifestations, bestRepresentation },
    workId: wid
  },
  work,
  selection,
  onSelectMaterialType,
  selectedPeriodical,
  selectPeriodicalHandler,
  children,
  isGlobalMaterial = false,
  isAvailable,
  manifestationPickerSwitch
}) => {
  const {
    materialType: selectedMaterialType,
    manifestations: selectedManifestations
  } = selection;
  const materialTitleId = useId();
  const addToListRequest = useAddFavorite({ app: "material" });
  const title = getWorkTitle(work);
  const pid = getWorkPid(work);
  const coverPids = getManifestationsPids(selectedManifestations);

  const languageCode = getManifestationLanguageCode(selectedManifestations);

  const isYearbook =
    hasCorrectMaterialType(
      ManifestationMaterialType.yearBook,
      manifestations
    ) ||
    hasCorrectMaterialType(
      ManifestationMaterialType.yearBookOnline,
      manifestations
    );

  const buttonManifestations = getActionManifestations(selection);
  const buttonsType = resolveSelectionButtonsType(selection);
  // The manifestation the buttons lend, so the availability text asks about it too.
  const loanableManifestation =
    buttonsType?.type === "online" && buttonsType.online.type === "internal"
      ? buttonsType.online.loanableManifestation
      : null;

  const materialUnavailableNotice = (
    <div className="material-header__button">
      <MaterialUnavailableNotice />
    </div>
  );

  return (
    <header>
      <div className="material-header">
        <div className="material-header__favorite-button">
          <ButtonFavourite
            title={String(title)}
            id={wid}
            addToListRequest={addToListRequest}
          />
        </div>
        <div className="material-header__cover">
          <Cover
            ids={coverPids}
            bestRepresentation={bestRepresentation}
            size="large"
            displaySize="xlarge"
            animate
            shadow="small"
          />
        </div>
        <div
          data-cy="material-header-content"
          className="material-header__content"
        >
          <MaterialHeaderText
            title={String(title)}
            creators={creators}
            languageCode={languageCode}
            materialTitleId={materialTitleId}
          />

          {!isGlobalMaterial && (
            <div
              className={clsx("material-header__material-selection", {
                "material-header__material-selection--with-switch": Boolean(
                  manifestationPickerSwitch
                )
              })}
            >
              <div
                className={clsx("material-header__availability-label", {
                  // The picker switch sits between the labels and buttons.
                  "material-header__availability-label--compact": Boolean(
                    manifestationPickerSwitch
                  )
                })}
              >
                <AvailabilityLabels
                  cursorPointer
                  workId={wid}
                  manifestations={manifestations}
                  selectedMaterialType={selectedMaterialType}
                  onSelectMaterialType={onSelectMaterialType}
                />
              </div>
              {manifestationPickerSwitch}
            </div>
          )}
          {/* Global works are not in the library's own catalogue, so they can
              neither be reserved nor loaned here. They only get the notice. */}
          {isGlobalMaterial && materialUnavailableNotice}
          {!isGlobalMaterial && (
            <>
              {isPeriodical(selectedManifestations) && (
                <MaterialPeriodical
                  faustId={convertPostIdToFaustId(pid)}
                  selectedPeriodical={selectedPeriodical}
                  selectPeriodicalHandler={selectPeriodicalHandler}
                  isYearbook={isYearbook}
                />
              )}
              {buttonsType ? (
                <div className="material-header__button">
                  <MaterialButtons
                    type={buttonsType}
                    manifestations={buttonManifestations}
                    workId={wid}
                    dataCy="material-header-buttons"
                    materialTitleId={materialTitleId}
                  />
                </div>
              ) : (
                materialUnavailableNotice
              )}
              <SelectedAccessHelpText selection={selection} />
              {/* MaterialAvailabilityText is only shown for:
                - online manifestations the buttons lend
                - physical manifestations
                - that are not periodical or articles
                - that are available in at least one local library branch
              */}
              {shouldShowMaterialAvailabilityText(
                selectedManifestations,
                loanableManifestation
              ) &&
                isAvailable && (
                  <MaterialAvailabilityText
                    manifestations={selectedManifestations}
                    loanableManifestation={loanableManifestation}
                  />
                )}
              {children}
            </>
          )}
        </div>
      </div>
    </header>
  );
};

type SelectedAccessHelpTextProps = {
  selection: MaterialTypeSelection;
};

/**
 * Explains the access the selected article's button takes.
 */
const SelectedAccessHelpText = ({ selection }: SelectedAccessHelpTextProps) => {
  const t = useText();

  if (selection.kind !== "by-manifestation-id" || !selection.selectedAccess) {
    return null;
  }

  return (
    <p
      className="material-header__help-text"
      data-cy="material-header-help-text"
    >
      {getAccessHelpText(selection.selectedAccess, t)}
    </p>
  );
};

export default MaterialHeader;
