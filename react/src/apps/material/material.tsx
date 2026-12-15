import CreateIcon from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/Create.svg";
import Receipt from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/Receipt.svg";
import VariousIcon from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/Various.svg";
import React, { useEffect, useState } from "react";
import { first } from "lodash";
import { useUpdateEffect } from "react-use";
import { hasCorrectAccessType } from "../../components/material/manifestation-access-helpers";
import MaterialDescription from "../../components/material/MaterialDescription";
import MaterialDetailsList from "../../components/material/MaterialDetailsList";
import MaterialHeader from "../../components/material/MaterialHeader";
import MaterialMainfestationItem from "../../components/material/MaterialMainfestationItem";
import { MaterialReviews } from "../../components/material/MaterialReviews";
import MaterialSkeleton from "../../components/material/MaterialSkeleton";
import { PeriodicalEdition } from "../../components/material/periodical/helper";
import { statistics } from "../../core/statistics/statistics";
import {
  useCollectPageStatistics,
  usePageStatistics
} from "../../core/statistics/useStatistics";
import { getAllFaustIds } from "../../core/utils/helpers/general";
import { usePatronData } from "../../core/utils/helpers/usePatronData";
import { useText } from "../../core/utils/text";
import { Manifestation, Work } from "../../core/utils/types/entities";
import { WorkId } from "../../core/utils/types/ids";
import { useGetWork } from "../../core/utils/useGetWork";
import { useEditionSwitch } from "../../core/utils/useEditionSwitch";
import {
  getActionManifestations,
  getDetailsListData,
  getManifestationChildrenOrAdults,
  getManifestationsOrderByTypeAndYear,
  isParallelReservation,
  getDisclosureOpenStatesFromUrl,
  MaterialTypeSelection
} from "./helper";
import { useMaterialTypeSelectionFromUrl } from "./useMaterialTypeSelectionFromUrl";
import MaterialDisclosure from "./MaterialDisclosure";
import ArticleModals from "./ArticleModals";
import ReservationFindOnShelfModals from "./ReservationFindOnShelfModals";
import OnlineInternalModal from "../../components/reservation/OnlineInternalModal";
import MaterialGridRelated from "../../components/material-grid-related/MaterialGridRelated";
import useAvailabilityData from "../../components/availability-label/useAvailabilityData";
import { AccessTypeCodeEnum } from "../../core/dbc-gateway/generated/graphql";
import { useScrollToLocation } from "../../core/utils/UseScrollToLocation";
import EditionSwitchModal from "../../components/reservation/EditionSwitchModal";
import { ManifestationPickerModal } from "../../components/material/manifestation-picker/ManifestationPickerModal";
import { resolveManifestationPicker } from "../../components/material/manifestation-picker/manifestation-picker-helpers";
import { ManifestationPickerSwitch } from "../../components/material/manifestation-picker/ManifestationPickerSwitch";

export interface MaterialProps {
  wid: WorkId;
}

const Material: React.FC<MaterialProps> = ({ wid }) => {
  const t = useText();

  const [selectedPeriodical, setSelectedPeriodical] =
    useState<PeriodicalEdition | null>(null);

  const { data, isLoading, workType } = useGetWork(wid);

  const { materialTypeSelection, selectMaterialType, selectManifestation } =
    useMaterialTypeSelectionFromUrl(data?.work ? (data.work as Work) : null);

  const { data: userData } = usePatronData();
  const { updatePageStatistics } = usePageStatistics();
  const disclosureOpenStates = getDisclosureOpenStatesFromUrl();
  const { handleReserveFirstAvailable } = useEditionSwitch(
    materialTypeSelection?.manifestations ?? null
  );

  useUpdateEffect(() => {
    updatePageStatistics({ waitTime: 2500 });
  }, [materialTypeSelection?.materialType, selectedPeriodical]);

  // We need availability in order to show availability text under action buttons
  const { isAvailable, isLoading: isAvailabilityLoading } = useAvailabilityData(
    {
      accessTypes: [AccessTypeCodeEnum.Physical, AccessTypeCodeEnum.Online],
      faustIds: materialTypeSelection
        ? getAllFaustIds(materialTypeSelection.manifestations)
        : [],
      identifier: null, // Not needed.
      // "manifestText" is used inside the availability hook to check whether the material is an article
      // which we check inside shouldShowMaterialAvailabilityText() helper here.
      manifestText: "NOT AN ARTICLE",
      enabled: !!materialTypeSelection
    }
  );

  useScrollToLocation([data?.work, isAvailabilityLoading]);

  if (isLoading || !data?.work || !materialTypeSelection) {
    return <MaterialSkeleton />;
  }

  const { manifestations: selectedManifestations } = materialTypeSelection;

  const work = data.work as Work;
  const hasReview = work.relations.hasReview;
  const manifestations = work.manifestations.all;

  const manifestationPicker = resolveManifestationPicker(materialTypeSelection);

  const detailsListData = getDetailsListData({
    manifestation: getActionManifestations(materialTypeSelection)[0],
    work,
    t
  });

  return (
    <>
      <section className="material-page">
        <MaterialHeader
          wid={wid}
          work={work}
          selection={materialTypeSelection}
          onSelectMaterialType={selectMaterialType}
          selectedPeriodical={selectedPeriodical}
          selectPeriodicalHandler={setSelectedPeriodical}
          isGlobalMaterial={workType === "global"}
          isAvailable={isAvailable}
          manifestationPickerSwitch={
            materialTypeSelection.kind === "by-manifestation-id" && (
              <ManifestationPickerSwitch
                selectedManifestation={
                  materialTypeSelection.selectedManifestation
                }
                picker={manifestationPicker}
              />
            )
          }
        >
          {manifestations.map((manifestation) => (
            <React.Fragment key={manifestation.pid}>
              {hasCorrectAccessType(AccessTypeCodeEnum.Online, [
                manifestation
              ]) ? (
                <OnlineInternalModal
                  workId={wid}
                  manifestation={manifestation}
                />
              ) : (
                <ReservationFindOnShelfModals
                  patron={userData?.patron}
                  manifestations={[manifestation]}
                  selectedPeriodical={selectedPeriodical}
                  work={work}
                  setSelectedPeriodical={setSelectedPeriodical}
                />
              )}
              <ArticleModals
                patron={userData?.patron}
                manifestation={manifestation}
                workId={wid}
              />
            </React.Fragment>
          ))}
          {/* Only create a main version of "reservation" & "find on shelf" modal for physical materials with multiple editions.
        Online materials lead to external links, or to same modals as are created for singular editions. */}
          {isParallelReservation(selectedManifestations) && (
            <ReservationFindOnShelfModals
              patron={userData?.patron}
              manifestations={selectedManifestations}
              selectedPeriodical={selectedPeriodical}
              work={work}
              setSelectedPeriodical={setSelectedPeriodical}
            />
          )}
          <EditionSwitchModal
            work={work}
            workId={wid}
            handleReserveFirstAvailable={handleReserveFirstAvailable}
          />
          {/* Beside the other modals, so selectManifestation reaches it
              without passing through MaterialHeader. */}
          {manifestationPicker && (
            <ManifestationPickerModal
              picker={manifestationPicker}
              work={work}
              selection={materialTypeSelection}
              onConfirm={selectManifestation}
            />
          )}
        </MaterialHeader>
        <MaterialDescription work={work} />
        <div className="disclosure-section">
          {/* Since we cannot trust the editions for global manifestations */}
          {/* we limit them to only occur if the loaded work is global */}
          {workType === "local" && (
            <MaterialDisclosure
              title={`${t("editionsText")} (${manifestations.length})`}
              icon={VariousIcon}
              dataCy="material-editions-disclosure"
              open={disclosureOpenStates.editions}
            >
              <>
                {getManifestationsOrderByTypeAndYear(manifestations).map(
                  (manifestation: Manifestation) => {
                    return (
                      <MaterialMainfestationItem
                        key={manifestation.pid}
                        manifestation={manifestation}
                        workId={wid}
                      />
                    );
                  }
                )}
              </>
            </MaterialDisclosure>
          )}
          <MaterialDisclosure
            dataCy="material-details-disclosure"
            title={t("detailsText")}
            icon={Receipt}
            open={disclosureOpenStates.details}
          >
            <MaterialDetailsList
              id={`material-details-${wid}`}
              className="pl-80 pb-48"
              data={detailsListData}
            />
          </MaterialDisclosure>
          {hasReview && hasReview.length > 0 && (
            <MaterialDisclosure
              dataCy="material-reviews-disclosure"
              title={t("reviewsText")}
              icon={CreateIcon}
            >
              <MaterialReviews pids={hasReview.map((review) => review.pid)} />
            </MaterialDisclosure>
          )}
        </div>
      </section>
      {work && (
        <section>
          <MaterialGridRelated work={work} />
        </section>
      )}
      <MaterialPageStatistics work={work} selection={materialTypeSelection} />
    </>
  );
};

type MaterialPageStatisticsProps = {
  work: Work;
  selection: MaterialTypeSelection;
};

/**
 * Collects the page statistics for the work and the selected material type.
 * Renders nothing.
 */
const MaterialPageStatistics = ({
  work,
  selection
}: MaterialPageStatisticsProps) => {
  const { collectPageStatistics } = useCollectPageStatistics();

  const { genreAndForm, mainLanguages, dk5MainEntry, fictionNonfiction } = work;

  useEffect(() => {
    collectPageStatistics({
      ...statistics.materialGenre,
      trackedData: genreAndForm.join(", ")
    });

    collectPageStatistics({
      ...statistics.materialLanguage,
      trackedData: mainLanguages.map((language) => language.display).join(", ")
    });

    if (dk5MainEntry) {
      collectPageStatistics({
        ...statistics.materialTopicNumber,
        trackedData: dk5MainEntry.display
      });
    }

    collectPageStatistics({
      ...statistics.materialAudience,
      trackedData: getManifestationChildrenOrAdults(
        work.manifestations.bestRepresentation
      )
    });

    if (fictionNonfiction) {
      collectPageStatistics({
        ...statistics.materialFictionNonFiction,
        trackedData: fictionNonfiction.display
      });
    }
    // In this case we only want to track once - on work data load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [work.workId]);

  useEffect(() => {
    collectPageStatistics({
      ...statistics.materialType,
      trackedData: selection.materialType
    });
    collectPageStatistics({
      ...statistics.materialSource,
      trackedData: first(first(selection.manifestations)?.source) ?? "No source"
    });
    // Tracked on load, and again when the patron picks another material type.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selection.materialType]);

  return null;
};

export default Material;
