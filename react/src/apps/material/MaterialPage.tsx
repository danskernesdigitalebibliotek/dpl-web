import CreateIcon from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/Create.svg";
import Receipt from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/Receipt.svg";
import VariousIcon from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/Various.svg";
import React, { FC, useEffect, useId, useMemo, useState } from "react";
import { AvailabilityLabels } from "../../components/availability-label/availability-labels";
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
import { PeriodicalEdition } from "../../components/material/periodical/helper";
import MaterialGridRelated from "../../components/material-grid-related/MaterialGridRelated";
import { usePageStatistics } from "../../core/statistics/useStatistics";
import { useConfig } from "../../core/utils/config";
import { getAllFaustIds, getWorkPid } from "../../core/utils/helpers/general";
import {
  divideManifestationsByMaterialType,
  getManifestationsOrderByTypeAndYear,
  getMaterialType
} from "../../core/utils/helpers/manifestation-material-type";
import {
  MaterialAction,
  resolveMaterialAction
} from "../../core/utils/helpers/material-action";
import { editionSwitchModalId } from "../../core/utils/helpers/modal-ids";
import { prepareMaterialAction } from "../../core/utils/helpers/physical-reservation";
import { useModalButtonHandler } from "../../core/utils/modal";
import { useText } from "../../core/utils/text";
import { Work } from "../../core/utils/types/entities";
import { useEditionSwitch } from "../../core/utils/useEditionSwitch";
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
import { useMaterialUrlState } from "./useMaterialUrlState";
import { useSelectedManifestations } from "./useSelectedManifestations";

type MaterialPageProps = {
  work: Work;
  workType: "local" | "global";
};

const isArticleAction = (action: MaterialAction) =>
  action.kind === "order-digital-article" ||
  action.kind === "read-retriever-article";

/**
 * The material page of a loaded work. Decides what can be done with the
 * selected material type and with each edition, fetches what those actions
 * need, and hands both to the components that show them.
 */
const MaterialPage: FC<MaterialPageProps> = ({ work, workType }) => {
  const t = useText();
  const config = useConfig();
  const materialTitleId = useId();
  const { open } = useModalButtonHandler();
  const { updatePageStatistics } = usePageStatistics();
  const {
    workId,
    manifestations: { all: manifestations },
    relations: { hasReview }
  } = work;
  // Global works are not in the library's own catalogue, so they can neither
  // be reserved nor loaned here, and their editions cannot be trusted.
  const isLocalWork = workType === "local";

  const {
    materialType,
    setMaterialType,
    openDisclosures,
    linkedManifestationPid
  } = useMaterialUrlState();
  const selection = useSelectedManifestations({
    work,
    materialType,
    setMaterialType
  });
  const selectedManifestations = useMemo(
    () => selection?.manifestations ?? [],
    [selection]
  );
  const selectedMaterialType = selection?.materialType;
  const [selectedPeriodical, setSelectedPeriodical] =
    useState<PeriodicalEdition | null>(null);
  // The material type of the reservation whose edition is being switched.
  const [editionSwitchMaterialType, setEditionSwitchMaterialType] = useState<
    string | null
  >(null);

  const headerAction = useMemo(
    () => resolveMaterialAction(selectedManifestations),
    [selectedManifestations]
  );
  const editions = useMemo(() => {
    const orderedManifestations =
      getManifestationsOrderByTypeAndYear(manifestations);

    return orderedManifestations.map((manifestation) => ({
      manifestation,
      action: resolveMaterialAction([manifestation])
    }));
  }, [manifestations]);
  const editionSwitchAction = useMemo(() => {
    const manifestationsByMaterialType =
      divideManifestationsByMaterialType(manifestations);
    const manifestationsToSwitchBetween = editionSwitchMaterialType
      ? manifestationsByMaterialType[editionSwitchMaterialType]
      : selectedManifestations;

    return resolveMaterialAction(manifestationsToSwitchBetween ?? []);
  }, [manifestations, editionSwitchMaterialType, selectedManifestations]);
  const editionActions = editions.map(({ action }) => action);
  const actions = [headerAction, editionSwitchAction, ...editionActions];

  const session = usePatronSession();
  const residency = useResidency({ enabled: actions.some(isArticleAction) });
  const availabilityQuery = useGetAvailability({
    faustIds: getAllFaustIds(manifestations),
    config,
    options: { query: { enabled: isLocalWork } }
  });
  const physicalAvailability = {
    data: availabilityQuery.data,
    isLoading: availabilityQuery.isLoading
  };
  const headerHoldings = useGetHoldings({
    faustIds:
      headerAction.kind === "reserve-physical" ? headerAction.faustIds : [],
    config,
    blacklist: "availability",
    options: {
      query: {
        enabled: isLocalWork && headerAction.kind === "reserve-physical"
      }
    }
  });
  const { handleReserveFirstAvailable } = useEditionSwitch(editionSwitchAction);

  useMaterialPageStatistics(work);
  useSelectionStatistics(selectedManifestations);
  useScrollToLocation([work]);

  useEffect(() => {
    updatePageStatistics({ waitTime: 2500 });
    // The page view is tracked again whenever the selection changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMaterialType, selectedPeriodical]);

  if (!selection) {
    return null;
  }

  const pid = getWorkPid(work);
  const detailsListData = getDetailsListData(materialPageDetailsRows, {
    manifestation: selectedManifestations[0],
    work,
    t
  });
  const preparedHeaderAction =
    headerAction.kind === "unavailable"
      ? headerAction
      : prepareMaterialAction(headerAction, {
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
              selectedManifestations={selectedManifestations}
              allManifestations={manifestations}
              selectedPeriodical={selectedPeriodical}
              onSelectPeriodical={setSelectedPeriodical}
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
            actions={actions}
            editions={editions}
            session={session}
            residency={residency}
            physicalAvailability={physicalAvailability}
            selectedPeriodical={selectedPeriodical}
            setSelectedPeriodical={setSelectedPeriodical}
            onSwitchEdition={(reservation) => {
              setEditionSwitchMaterialType(
                getMaterialType(reservation.manifestations)
              );
              open(editionSwitchModalId());
            }}
            onReserveFirstAvailable={handleReserveFirstAvailable}
          />
        )}
        <MaterialDescription pid={pid} work={work} />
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
