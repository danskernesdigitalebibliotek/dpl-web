import React, { useEffect, useId } from "react";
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
import { useCollectPageStatistics } from "../../core/statistics/useStatistics";
import { statistics } from "../../core/statistics/statistics";
import {
  getActionManifestations,
  getManifestationLanguageCode,
  getWorkTitle,
  MaterialTypeSelection,
  resolveSelectionButtonsType
} from "../../apps/material/helper";
import { isPeriodical, shouldShowMaterialAvailabilityText } from "./helper";
import { first } from "lodash";
import { hasCorrectMaterialType } from "./material-buttons/helper";
import { ManifestationMaterialType } from "../../core/utils/types/material-type";
import { useAddFavorite } from "../button-favourite/useAddFavorite";
import { ManifestationLine } from "./manifestation-picker/ManifestationLine";
import { ManifestationPicker } from "./manifestation-picker/resolveManifestationPicker";
import { getAccessHelpText } from "./article";
import { useText } from "../../core/utils/text";

interface MaterialHeaderProps {
  wid: WorkId;
  work: Work;
  selection: MaterialTypeSelection;
  manifestationPicker: ManifestationPicker | null;
  onSelectMaterialType: (materialType: string) => void;
  selectedPeriodical: PeriodicalEdition | null;
  selectPeriodicalHandler: (selectedPeriodical: PeriodicalEdition) => void;
  children: React.ReactNode;
  isGlobalMaterial: boolean;
  isAvailable: boolean | null;
}

const MaterialHeader: React.FC<MaterialHeaderProps> = ({
  work: {
    creators,
    manifestations: { all: manifestations, bestRepresentation },
    workId: wid
  },
  work,
  selection,
  manifestationPicker,
  onSelectMaterialType,
  selectedPeriodical,
  selectPeriodicalHandler,
  children,
  isGlobalMaterial = false,
  isAvailable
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
  const { collectPageStatistics } = useCollectPageStatistics();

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

  useEffect(() => {
    collectPageStatistics({
      ...statistics.materialType,
      trackedData: selectedMaterialType
    });
    collectPageStatistics({
      ...statistics.materialSource,
      trackedData: first(first(selectedManifestations)?.source) ?? "No source"
    });
    // We just want to track if the currently selected manifestation changes (which should be once - on initial render)
    // and when the currently selected manifestation's material type changes - on availability button click.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMaterialType]);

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
    <header className="border-bottom">
      <div className="material-header">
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
          <ButtonFavourite
            title={String(title)}
            id={wid}
            addToListRequest={addToListRequest}
          />
          <MaterialHeaderText
            title={String(title)}
            creators={creators}
            languageCode={languageCode}
            materialTitleId={materialTitleId}
          />
          <div
            className={clsx("material-header__availability-label", {
              // Articles show the edition line between the labels and buttons.
              "material-header__availability-label--compact":
                selection.kind === "article"
            })}
          >
            {!isGlobalMaterial && (
              <AvailabilityLabels
                cursorPointer
                workId={wid}
                manifestations={manifestations}
                selectedMaterialType={selectedMaterialType}
                onSelectMaterialType={onSelectMaterialType}
              />
            )}
          </div>
          {/* Global works are not in the library's own catalogue, so they can
              neither be reserved nor loaned here. They only get the notice. */}
          {isGlobalMaterial && materialUnavailableNotice}
          {!isGlobalMaterial && (
            <>
              <ManifestationLine
                selection={selection}
                picker={manifestationPicker}
              />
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

  if (selection.kind !== "article" || !selection.access) {
    return null;
  }

  return (
    <p
      className="material-header__help-text"
      data-cy="material-header-help-text"
    >
      {getAccessHelpText(selection.access, t)}
    </p>
  );
};

export default MaterialHeader;
