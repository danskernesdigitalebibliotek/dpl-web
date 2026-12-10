import React, { useId } from "react";
import {
  type Work,
  type WorkRecord
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { useDeepCompareEffect } from "react-use";
import { AvailabilityLabels } from "../availability-label/availability-labels";
import ButtonFavourite from "../button-favourite/button-favourite";
import { Cover } from "../cover/cover";
import MaterialAvailabilityText from "./MaterialAvailabilityText/MaterialAvailabilityText";
import MaterialHeaderText from "./MaterialHeaderText";
import UIMaterialHeader from "./UIMaterialHeader";
import MaterialButtons from "./material-buttons/MaterialButtons";
import { resolveMaterialButtonsType } from "./material-buttons/resolveMaterialButtonsType";
import MaterialUnavailableNotice from "./MaterialUnavailableNotice/MaterialUnavailableNotice";
import MaterialPeriodical from "./periodical/MaterialPeriodical";
import { PeriodicalEdition } from "./periodical/helper";
import { useCollectPageStatistics } from "../../core/statistics/useStatistics";
import { statistics } from "../../core/statistics/statistics";
import {
  getLanguageCodeOfRecords,
  getMaterialTypesOfRecords,
  shouldShowMaterialAvailabilityText
} from "./helper";
import { first } from "lodash";
import { hasMaterialType, isPeriodical } from "../../core/utils/helpers/record";
import { ManifestationMaterialType } from "../../core/utils/types/material-type";
import { useAddFavorite } from "../button-favourite/useAddFavorite";

interface MaterialHeaderProps {
  work: Work;
  selectedRecords: readonly WorkRecord[];
  onSelectRecords: (records: readonly WorkRecord[]) => void;
  selectedPeriodical: PeriodicalEdition | null;
  onSelectPeriodical: (selectedPeriodical: PeriodicalEdition) => void;
  isAvailable: boolean | null;
  children: React.ReactNode;
}

const MaterialHeader: React.FC<MaterialHeaderProps> = ({
  work,
  selectedRecords,
  onSelectRecords,
  selectedPeriodical,
  onSelectPeriodical,
  isAvailable,
  children
}) => {
  const materialTitleId = useId();
  const addToListRequest = useAddFavorite({ app: "material" });
  const title = work.title || "Unknown title";
  const wid = work.id;
  const isGlobalMaterial = work.catalogue === "global";
  const coverPids = selectedRecords.map(({ pid }) => pid);
  const { collectPageStatistics } = useCollectPageStatistics();
  // This is used to track whether the user is changing between material types or just clicking the same button over
  const manifestationMaterialTypes = getMaterialTypesOfRecords(selectedRecords);

  const languageCode = getLanguageCodeOfRecords(selectedRecords);

  const isYearbook =
    hasMaterialType(ManifestationMaterialType.yearBook, work.records) ||
    hasMaterialType(ManifestationMaterialType.yearBookOnline, work.records);

  useDeepCompareEffect(() => {
    collectPageStatistics({
      ...statistics.materialType,
      trackedData: manifestationMaterialTypes.join(", ")
    });
    collectPageStatistics({
      ...statistics.materialSource,
      trackedData: first(first(selectedRecords)?.source) ?? "No source"
    });
    // We just want to track if the currently selected manifestation changes (which should be once - on initial render)
    // and when the currently selected manifestation's material type changes - on availability button click.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manifestationMaterialTypes]);

  const buttonsType = resolveMaterialButtonsType(selectedRecords);
  // The record the buttons lend, so the availability text asks about it too.
  const loanableRecord =
    buttonsType?.type === "online" && buttonsType.online.type === "internal"
      ? buttonsType.online.loanableRecord
      : null;

  const cover = (
    <Cover
      ids={coverPids}
      bestRepresentation={work.bestRepresentation}
      size="large"
      displaySize="xlarge"
      animate
      shadow="small"
    />
  );
  const favourite = (
    <ButtonFavourite
      title={title}
      id={wid}
      addToListRequest={addToListRequest}
    />
  );
  const headerText = (
    <MaterialHeaderText
      title={title}
      creators={work.creators}
      languageCode={languageCode}
      materialTitleId={materialTitleId}
    />
  );
  const unavailableNotice = <MaterialUnavailableNotice />;

  if (isGlobalMaterial) {
    return (
      <UIMaterialHeader
        kind="global"
        cover={cover}
        favourite={favourite}
        headerText={headerText}
        unavailableNotice={unavailableNotice}
      />
    );
  }

  return (
    <UIMaterialHeader
      kind="local"
      cover={cover}
      favourite={favourite}
      headerText={headerText}
      unavailableNotice={unavailableNotice}
      availabilityLabels={
        <AvailabilityLabels
          work={work}
          selectedRecords={selectedRecords}
          onSelectRecords={onSelectRecords}
        />
      }
      periodical={
        isPeriodical(selectedRecords) && (
          <MaterialPeriodical
            faustId={work.bestRepresentation.faustId}
            selectedPeriodical={selectedPeriodical}
            selectPeriodicalHandler={onSelectPeriodical}
            isYearbook={isYearbook}
          />
        )
      }
      buttons={
        buttonsType && (
          <MaterialButtons
            type={buttonsType}
            records={selectedRecords}
            workId={wid}
            dataCy="material-header-buttons"
            materialTitleId={materialTitleId}
          />
        )
      }
      /* MaterialAvailabilityText is only shown for:
        - online records the buttons lend
        - physical records
        - that are not periodical or articles
        - that are available in at least one local library branch
      */
      availabilityText={
        shouldShowMaterialAvailabilityText(selectedRecords, loanableRecord) &&
        isAvailable && (
          <MaterialAvailabilityText
            records={selectedRecords}
            loanableRecord={loanableRecord}
          />
        )
      }
    >
      {children}
    </UIMaterialHeader>
  );
};

export default MaterialHeader;
