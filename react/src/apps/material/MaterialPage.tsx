import CreateIcon from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/Create.svg";
import Receipt from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/Receipt.svg";
import VariousIcon from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/Various.svg";
import React, { FC, useEffect, useState } from "react";
import MaterialDescription from "../../components/material/MaterialDescription";
import MaterialDetailsList from "../../components/material/MaterialDetailsList";
import {
  getDetailsListData,
  materialPageDetailsRows
} from "../../components/material/details-list-rows";
import MaterialHeader from "../../components/material/MaterialHeader";
import MaterialMainfestationItem from "../../components/material/MaterialMainfestationItem";
import { MaterialReviews } from "../../components/material/MaterialReviews";
import { PeriodicalEdition } from "../../components/material/periodical/helper";
import MaterialGridRelated from "../../components/material-grid-related/MaterialGridRelated";
import { usePageStatistics } from "../../core/statistics/useStatistics";
import { getWorkPid } from "../../core/utils/helpers/general";
import { getManifestationsOrderByTypeAndYear } from "../../core/utils/helpers/manifestation-material-type";
import { usePatronData } from "../../core/utils/helpers/usePatronData";
import { useText } from "../../core/utils/text";
import { Work } from "../../core/utils/types/entities";
import { useEditionSwitch } from "../../core/utils/useEditionSwitch";
import { useScrollToLocation } from "../../core/utils/UseScrollToLocation";
import MaterialDisclosure from "./MaterialDisclosure";
import MaterialModals from "./MaterialModals";
import { useMaterialPageStatistics } from "./useMaterialPageStatistics";
import { useMaterialUrlState } from "./useMaterialUrlState";
import { useSelectedManifestations } from "./useSelectedManifestations";

type MaterialPageProps = {
  work: Work;
  workType: "local" | "global";
};

/** The material page of a loaded work. */
const MaterialPage: FC<MaterialPageProps> = ({ work, workType }) => {
  const t = useText();
  const { materialType, setMaterialType, openDisclosures } =
    useMaterialUrlState();
  const selection = useSelectedManifestations({
    work,
    materialType,
    setMaterialType
  });
  const [selectedPeriodical, setSelectedPeriodical] =
    useState<PeriodicalEdition | null>(null);
  const { data: userData } = usePatronData();
  const { updatePageStatistics } = usePageStatistics();
  const selectedManifestations = selection?.manifestations ?? [];
  const { handleReserveFirstAvailable } = useEditionSwitch(
    selectedManifestations
  );
  const selectedMaterialType = selection?.materialType;

  useMaterialPageStatistics(work);
  useScrollToLocation([work]);

  useEffect(() => {
    updatePageStatistics({ waitTime: 2500 });
    // The page view is tracked again whenever the selection changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMaterialType, selectedPeriodical]);

  if (!selection) {
    return null;
  }

  const {
    workId,
    manifestations: { all: manifestations },
    relations: { hasReview }
  } = work;
  const pid = getWorkPid(work);
  const detailsListData = getDetailsListData(materialPageDetailsRows, {
    manifestation: selectedManifestations[0],
    work,
    t
  });
  const editions = getManifestationsOrderByTypeAndYear(manifestations);
  const isLocalWork = workType === "local";

  return (
    <>
      <section className="material-page">
        <MaterialHeader
          work={work}
          selectedManifestations={selectedManifestations}
          onSelectMaterialType={setMaterialType}
          selectedPeriodical={selectedPeriodical}
          selectPeriodicalHandler={setSelectedPeriodical}
          isGlobalMaterial={!isLocalWork}
        />
        {/* Global works are not in the library's own catalogue, so nothing
            on the page can open a modal for them. */}
        {isLocalWork && (
          <MaterialModals
            work={work}
            selectedManifestations={selectedManifestations}
            patron={userData?.patron ?? undefined}
            selectedPeriodical={selectedPeriodical}
            setSelectedPeriodical={setSelectedPeriodical}
            handleReserveFirstAvailable={handleReserveFirstAvailable}
          />
        )}
        <MaterialDescription pid={pid} work={work} />
        <div className="disclosure-section">
          {/* The editions of a global work cannot be trusted, so they are
              only listed for a work in the library's own catalogue. */}
          {isLocalWork && (
            <MaterialDisclosure
              title={`${t("editionsText")} (${manifestations.length})`}
              icon={VariousIcon}
              dataCy="material-editions-disclosure"
              open={openDisclosures.editions}
            >
              {editions.map((manifestation) => (
                <MaterialMainfestationItem
                  key={manifestation.pid}
                  manifestation={manifestation}
                  workId={workId}
                />
              ))}
            </MaterialDisclosure>
          )}
          <MaterialDisclosure
            dataCy="material-details-disclosure"
            title={t("detailsText")}
            icon={Receipt}
            open={openDisclosures.details}
          >
            <MaterialDetailsList
              id={`material-details-${workId}`}
              className="pl-80 pb-48"
              data={detailsListData}
            />
          </MaterialDisclosure>
          {hasReview && hasReview.length > 0 && (
            <MaterialDisclosure
              dataCy="material-reviews-disclosure"
              title={t("reviewsText")}
              icon={CreateIcon}
              open={openDisclosures.reviews}
            >
              <MaterialReviews pids={hasReview.map((review) => review.pid)} />
            </MaterialDisclosure>
          )}
        </div>
      </section>
      <section>
        <MaterialGridRelated work={work} />
      </section>
    </>
  );
};

export default MaterialPage;
