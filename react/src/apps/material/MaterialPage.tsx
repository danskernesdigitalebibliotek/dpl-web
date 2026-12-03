import VariousIcon from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/Various.svg";
import React, { FC, useId, useMemo } from "react";
import { uniq } from "lodash";
import { AvailabilityLabels } from "../../components/availability-label/availability-labels";
import { useAvailabilityStatus } from "../../components/availability-label/useAvailabilityStatus";
import EditionList from "../../components/material/EditionList";
import MaterialHeaderActions from "../../components/material/MaterialHeaderActions";
import { resolveAvailabilitySource } from "../../core/utils/helpers/availability-source";
import { inStableOrder } from "../../core/utils/helpers/general";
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
import MaterialDisclosure from "./MaterialDisclosure";
import MaterialModals from "./MaterialModals";
import MaterialPageLayout from "./MaterialPageLayout";
import { useMaterialPageStatistics } from "./useMaterialPageStatistics";
import { MaterialUrlState } from "./useMaterialUrlState";
import { ManifestationSelection } from "./useSelectedManifestations";
import { useSelectedIssue } from "./useSelectedIssue";

type MaterialPageProps = {
  work: Work;
  selection: ManifestationSelection;
  urlState: MaterialUrlState;
};

/**
 * The material page of a work in the library's own catalogue. Decides what
 * can be done with the selected material type and with each edition, fetches
 * what those actions need, and hands both to the components that show them.
 */
const MaterialPage: FC<MaterialPageProps> = ({
  work,
  selection,
  urlState: { setMaterialType, openDisclosures, linkedManifestationPid }
}) => {
  const t = useText();
  const materialTitleId = useId();
  const {
    workId,
    manifestations: { all: manifestations }
  } = work;
  const {
    materialType: selectedMaterialType,
    manifestations: selectedManifestations
  } = selection;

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
  // In a stable order, so the request is the same whichever type is selected.
  const physicalFaustIds = inStableOrder(
    uniq(
      actions.flatMap((action) =>
        action.kind === "reserve-physical" ? action.faustIds : []
      )
    )
  );

  const session = usePatronSession();
  const residency = useResidency({ enabled: actions.some(isArticleAction) });
  const physicalAvailability = toLoadable(
    useGetAvailability({
      faustIds: physicalFaustIds,
      options: { query: { enabled: physicalFaustIds.length > 0 } }
    })
  );
  const headerHoldings = toLoadable(
    useGetHoldings({
      faustIds:
        headerAction.kind === "reserve-physical" ? headerAction.faustIds : [],
      blacklist: "availability",
      options: { query: { enabled: headerAction.kind === "reserve-physical" } }
    })
  );
  const issueSelection = useSelectedIssue(headerAction);
  const selectedIssue = issueSelection.getIssueOf(headerAction);
  const selectedAvailabilityStatus = useAvailabilityStatus({
    source: resolveAvailabilitySource(selectedManifestations),
    physicalAvailability
  });

  useMaterialPageStatistics({
    work,
    selection,
    availabilityStatus: selectedAvailabilityStatus,
    selectedIssue
  });

  const preparedHeaderAction = prepareMaterialAction(headerAction, {
    availability: physicalAvailability,
    holdings: headerHoldings
  });

  return (
    <MaterialPageLayout
      work={work}
      selection={selection}
      openDisclosures={openDisclosures}
      materialTitleId={materialTitleId}
      availabilityLabels={
        <AvailabilityLabels
          cursorPointer
          workId={workId}
          manifestations={manifestations}
          selectedMaterialType={selectedMaterialType}
          onSelectMaterialType={setMaterialType}
          physicalAvailability={physicalAvailability}
        />
      }
      headerActions={
        <MaterialHeaderActions
          action={preparedHeaderAction}
          issuePicker={
            issueSelection.issuesByYear && selectedIssue
              ? {
                  issuesByYear: issueSelection.issuesByYear,
                  selectedIssue,
                  isReleasedYearly: issueSelection.isReleasedYearly,
                  onSelectIssue: (issue) =>
                    issueSelection.selectIssueOf(headerAction, issue)
                }
              : null
          }
          session={session}
          residency={residency}
          workId={workId}
          materialTitleId={materialTitleId}
        />
      }
      modals={
        <MaterialModals
          work={work}
          headerAction={headerAction}
          editions={editions}
          session={session}
          residency={residency}
          physicalAvailability={physicalAvailability}
          issueSelection={issueSelection}
        />
      }
      editionsDisclosure={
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
      }
    />
  );
};

export default MaterialPage;
