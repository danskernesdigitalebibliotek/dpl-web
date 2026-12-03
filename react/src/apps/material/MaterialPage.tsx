import CreateIcon from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/Create.svg";
import Receipt from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/Receipt.svg";
import VariousIcon from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/Various.svg";
import React, { FC, useEffect, useId, useMemo } from "react";
import { uniq } from "lodash";
import { AvailabilityLabels } from "../../components/availability-label/availability-labels";
import { useAvailabilityStatus } from "../../components/availability-label/useAvailabilityStatus";
import EditionList from "../../components/material/EditionList";
import MaterialDescription from "../../components/material/MaterialDescription";
import MaterialDetailsList from "../../components/material/MaterialDetailsList";
import {
  getDetailsListData,
  materialPageDetailsRows
} from "../../components/material/details-list-rows";
import MaterialHeader from "../../components/material/MaterialHeader";
import MaterialHeaderActions from "../../components/material/MaterialHeaderActions";
import { MaterialReviews } from "../../components/material/MaterialReviews";
import MaterialUnavailableNotice from "../../components/material/MaterialUnavailableNotice/MaterialUnavailableNotice";
import MaterialGridRelated from "../../components/material-grid-related/MaterialGridRelated";
import { usePageStatistics } from "../../core/statistics/useStatistics";
import { resolveAvailabilitySource } from "../../core/utils/helpers/availability-source";
import { toLoadable } from "../../core/utils/helpers/loadable";
import { getManifestationsOrderByTypeAndYear } from "../../core/utils/helpers/manifestation-material-type";
import {
  Edition,
  isArticleAction,
  resolveMaterialAction
} from "../../core/utils/helpers/material-action";
import { prepareMaterialAction } from "../../core/utils/helpers/prepared-material-action";
import { useText } from "../../core/utils/text";
import { Work } from "../../core/utils/types/entities";
import useGetAvailability from "../../core/utils/useGetAvailability";
import { useGetHoldings } from "../../core/utils/useGetHoldings";
import {
  usePatronSession,
  useResidency
} from "../../core/utils/usePatronSession";
import { useScrollToLocation } from "../../core/utils/UseScrollToLocation";
import MaterialDisclosure from "./MaterialDisclosure";
import MaterialModals from "./MaterialModals";
import {
  useMaterialPageStatistics,
  useSelectionStatistics
} from "./useMaterialPageStatistics";
import { MaterialUrlState } from "./useMaterialUrlState";
import { ManifestationSelection } from "./useSelectedManifestations";
import { useSelectedIssue } from "./useSelectedIssue";

type MaterialPageProps = {
  work: Work;
  workType: "local" | "global";
  selection: ManifestationSelection;
  urlState: MaterialUrlState;
};

/**
 * The material page of a loaded work. Decides what can be done with the
 * selected material type and with each edition, fetches what those actions
 * need, and hands both to the components that show them.
 */
const MaterialPage: FC<MaterialPageProps> = ({
  work,
  workType,
  selection: {
    materialType: selectedMaterialType,
    manifestations: selectedManifestations
  },
  urlState: { setMaterialType, openDisclosures, linkedManifestationPid }
}) => {
  const t = useText();
  const materialTitleId = useId();
  const { updatePageStatistics } = usePageStatistics();
  const {
    workId,
    manifestations: { all: manifestations },
    relations: { hasReview }
  } = work;
  // Global works are not in the library's own catalogue, so they can neither
  // be reserved nor loaned here, and their editions cannot be trusted.
  const isLocalWork = workType === "local";

  const issueSelection = useSelectedIssue();
  const headerAction = useMemo(
    () => resolveMaterialAction(selectedManifestations),
    [selectedManifestations]
  );
  const editions = useMemo(() => {
    const orderedManifestations =
      getManifestationsOrderByTypeAndYear(manifestations);

    return orderedManifestations.map((manifestation): Edition => ({
      manifestation,
      action: resolveMaterialAction([manifestation])
    }));
  }, [manifestations]);
  const actions = [headerAction, ...editions.map(({ action }) => action)];
  const physicalFaustIds = uniq(
    actions.flatMap((action) =>
      action.kind === "reserve-physical" ? action.faustIds : []
    )
  );

  const session = usePatronSession();
  const residency = useResidency({ enabled: actions.some(isArticleAction) });
  const physicalAvailability = toLoadable(
    useGetAvailability({
      faustIds: physicalFaustIds,
      options: {
        query: { enabled: isLocalWork && physicalFaustIds.length > 0 }
      }
    })
  );
  const headerHoldings = toLoadable(
    useGetHoldings({
      faustIds:
        headerAction.kind === "reserve-physical" ? headerAction.faustIds : [],
      blacklist: "availability",
      options: {
        query: {
          enabled: isLocalWork && headerAction.kind === "reserve-physical"
        }
      }
    })
  );
  const selectedAvailabilityStatus = useAvailabilityStatus({
    source: isLocalWork
      ? resolveAvailabilitySource(selectedManifestations)
      : null,
    physicalAvailability
  });
  const selectedIssue = issueSelection.getIssueOf(headerAction);

  useMaterialPageStatistics(work);
  useSelectionStatistics({
    selectedManifestations,
    availabilityStatus: selectedAvailabilityStatus
  });
  useScrollToLocation([work]);

  useEffect(() => {
    updatePageStatistics({ waitTime: 2500 });
    // The page view is tracked again whenever the selection changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMaterialType, selectedIssue]);

  const detailsListData = getDetailsListData(materialPageDetailsRows, {
    manifestation: selectedManifestations[0],
    work,
    t
  });
  const preparedHeaderAction = prepareMaterialAction(headerAction, {
    availability: physicalAvailability,
    holdings: headerHoldings
  });

  return (
    <>
      <section className="material-page">
        <MaterialHeader
          work={work}
          selectedManifestations={selectedManifestations}
          materialTitleId={materialTitleId}
          availabilityLabels={
            isLocalWork && (
              <AvailabilityLabels
                cursorPointer
                workId={workId}
                manifestations={manifestations}
                selectedMaterialType={selectedMaterialType}
                onSelectMaterialType={setMaterialType}
                physicalAvailability={physicalAvailability}
              />
            )
          }
        >
          {isLocalWork ? (
            <MaterialHeaderActions
              action={preparedHeaderAction}
              selectedIssue={selectedIssue}
              onSelectIssue={issueSelection.selectIssueOf}
              session={session}
              residency={residency}
              workId={workId}
              materialTitleId={materialTitleId}
            />
          ) : (
            <div className="material-header__button">
              <MaterialUnavailableNotice />
            </div>
          )}
        </MaterialHeader>
        {isLocalWork && (
          <MaterialModals
            work={work}
            headerAction={headerAction}
            editions={editions}
            session={session}
            residency={residency}
            physicalAvailability={physicalAvailability}
            issueSelection={issueSelection}
          />
        )}
        <MaterialDescription work={work} />
        <div className="disclosure-section">
          {isLocalWork && (
            <MaterialDisclosure
              title={`${t("editionsText")} (${manifestations.length})`}
              icon={VariousIcon}
              dataCy="material-editions-disclosure"
              open={openDisclosures.editions}
            >
              <EditionList
                editions={editions}
                placement="edition-list"
                physicalAvailability={physicalAvailability}
                session={session}
                residency={residency}
                workId={workId}
                linkedPid={linkedManifestationPid}
              />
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
