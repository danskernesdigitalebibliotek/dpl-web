import CreateIcon from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/Create.svg";
import Receipt from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/Receipt.svg";
import React, { FC, ReactNode } from "react";
import MaterialDescription from "../../components/material/MaterialDescription";
import MaterialDetailsList from "../../components/material/MaterialDetailsList";
import {
  getDetailsListData,
  materialPageDetailsRows
} from "../../components/material/details-list-rows";
import MaterialHeader from "../../components/material/MaterialHeader";
import { MaterialReviews } from "../../components/material/MaterialReviews";
import MaterialGridRelated from "../../components/material-grid-related/MaterialGridRelated";
import { useText } from "../../core/utils/text";
import { Work } from "../../core/utils/types/entities";
import { useScrollToLocation } from "../../core/utils/UseScrollToLocation";
import MaterialDisclosure from "./MaterialDisclosure";
import { MaterialUrlState } from "./useMaterialUrlState";
import { ManifestationSelection } from "./useSelectedManifestations";

type MaterialPageLayoutProps = {
  work: Work;
  selection: ManifestationSelection;
  openDisclosures: MaterialUrlState["openDisclosures"];
  materialTitleId: string;
  availabilityLabels?: ReactNode;
  /** What can be done with the selected material type. */
  headerActions: ReactNode;
  modals?: ReactNode;
  editionsDisclosure?: ReactNode;
};

/**
 * The parts every material page has: what the work is, its details and
 * reviews, and related works. What can be done with it is filled in by the
 * page of a local or a global work.
 */
const MaterialPageLayout: FC<MaterialPageLayoutProps> = ({
  work,
  selection: { manifestations: selectedManifestations },
  openDisclosures,
  materialTitleId,
  availabilityLabels,
  headerActions,
  modals,
  editionsDisclosure
}) => {
  const t = useText();
  const {
    workId,
    relations: { hasReview }
  } = work;
  const detailsListData = getDetailsListData(materialPageDetailsRows, {
    manifestation: selectedManifestations[0],
    work,
    t
  });

  useScrollToLocation([work]);

  return (
    <>
      <section className="material-page">
        <MaterialHeader
          work={work}
          selectedManifestations={selectedManifestations}
          materialTitleId={materialTitleId}
          availabilityLabels={availabilityLabels}
        >
          {headerActions}
        </MaterialHeader>
        {modals}
        <MaterialDescription work={work} />
        <div className="disclosure-section">
          {editionsDisclosure}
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

export default MaterialPageLayout;
