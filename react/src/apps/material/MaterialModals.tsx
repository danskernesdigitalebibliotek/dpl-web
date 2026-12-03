import React, { FC, useState } from "react";
import { uniqBy } from "lodash";
import { useSelector } from "react-redux";
import DigitalModal from "../../components/material/digital-modal/DigitalModal";
import RetrieverModal from "../../components/material/retriever/RetrieverModal";
import EditionSwitchModal from "../../components/reservation/EditionSwitchModal";
import OnlineInternalModal from "../../components/reservation/OnlineInternalModal";
import { AvailabilityV3 } from "../../core/fbs/model";
import { Loadable } from "../../core/utils/helpers/loadable";
import {
  divideManifestationsByMaterialType,
  getMaterialType
} from "../../core/utils/helpers/manifestation-material-type";
import {
  Edition,
  getMaterialActionKey,
  MaterialAction,
  MaterialActionOf,
  resolveMaterialAction
} from "../../core/utils/helpers/material-action";
import {
  editionSwitchModalId,
  getModalIdOfAction,
  getModalIdsOfAction
} from "../../core/utils/helpers/modal-ids";
import {
  canActAsPatron,
  getPatronOfSession,
  PatronSession
} from "../../core/utils/helpers/patron-session";
import { ModalIdsProps, useModalButtonHandler } from "../../core/utils/modal";
import { Work } from "../../core/utils/types/entities";
import { useUrls } from "../../core/utils/url";
import { Residency } from "../../core/utils/usePatronSession";
import ReservationFindOnShelfModals from "./ReservationFindOnShelfModals";
import { IssueSelection } from "./useSelectedIssue";

type MaterialModalsProps = {
  work: Work;
  headerAction: MaterialAction;
  editions: Edition[];
  session: PatronSession;
  residency: Residency;
  physicalAvailability: Loadable<AvailabilityV3[]>;
  issueSelection: IssueSelection;
};

/**
 * The modals that carry out the actions of the material page. They are
 * derived from the same actions as the buttons, and rendered under the id
 * the buttons open, so a button always has its modal.
 */
const MaterialModals: FC<MaterialModalsProps> = ({
  work,
  headerAction,
  editions,
  session,
  residency,
  physicalAvailability,
  issueSelection
}) => {
  const { workId } = work;
  const u = useUrls();
  const authUrl = u("authUrl");
  const { open, openGuarded } = useModalButtonHandler();
  const { modalIds: openModalIds } = useSelector(
    (state: ModalIdsProps) => state.modal
  );
  // The reservation whose edition the patron is about to switch.
  const [reservationBeingSwitched, setReservationBeingSwitched] =
    useState<MaterialActionOf<"reserve-physical"> | null>(null);

  // "Reserve the first available edition" reserves every edition of the
  // material type the reservation is for.
  const getFirstAvailableAction = () => {
    if (!reservationBeingSwitched) {
      return headerAction;
    }

    const manifestationsByMaterialType = divideManifestationsByMaterialType(
      work.manifestations.all
    );
    const materialType = getMaterialType(
      reservationBeingSwitched.manifestations
    );

    return resolveMaterialAction(
      manifestationsByMaterialType[materialType] ??
        reservationBeingSwitched.manifestations
    );
  };
  const firstAvailableAction = getFirstAvailableAction();

  const editionActions = editions.map(({ action }) => action);
  const actions = [headerAction, firstAvailableAction, ...editionActions];
  // A closed modal shows nothing, so only the open ones are rendered.
  const distinctActions = uniqBy(actions, getMaterialActionKey);
  const actionsWithOpenModal = distinctActions.filter((action) =>
    getModalIdsOfAction(action).some((modalId) =>
      openModalIds.includes(modalId)
    )
  );

  const handleReserveFirstAvailable = () => {
    const modalId = getModalIdOfAction(firstAvailableAction);

    if (modalId) {
      openGuarded({ authUrl, modalId, options: { replaceOpenModals: true } });
    }
  };

  const renderModals = (action: MaterialAction) => {
    switch (action.kind) {
      case "reserve-physical":
        return (
          <ReservationFindOnShelfModals
            action={action}
            session={session}
            physicalAvailability={physicalAvailability}
            selectedIssue={issueSelection.getIssueOf(action)}
            onSelectIssue={(issue) =>
              issueSelection.selectIssueOf(action, issue)
            }
            onSwitchEdition={() => {
              setReservationBeingSwitched(action);
              open(editionSwitchModalId());
            }}
            work={work}
          />
        );

      case "loan-digital":
        return (
          <OnlineInternalModal
            modalId={getModalIdOfAction(action)}
            workId={workId}
            loanableManifestation={action.loanableManifestation}
            patron={getPatronOfSession(session)}
          />
        );

      case "order-digital-article":
        return (
          canActAsPatron(session) && (
            <DigitalModal
              modalId={getModalIdOfAction(action)}
              pid={action.manifestation.pid}
              workId={workId}
              patronEmail={session.patron.emailAddress ?? ""}
            />
          )
        );

      case "read-retriever-article":
        return (
          canActAsPatron(session) && (
            <RetrieverModal
              modalId={getModalIdOfAction(action)}
              manifestation={action.manifestation}
              retrieverId={action.retrieverId}
              residency={residency}
            />
          )
        );

      case "open-external-link":
      case "unavailable":
        return null;
    }
  };

  return (
    <>
      {actionsWithOpenModal.map((action) => (
        <React.Fragment key={getMaterialActionKey(action)}>
          {renderModals(action)}
        </React.Fragment>
      ))}
      <EditionSwitchModal
        work={work}
        editions={editions}
        session={session}
        residency={residency}
        physicalAvailability={physicalAvailability}
        onReserveFirstAvailable={handleReserveFirstAvailable}
      />
    </>
  );
};

export default MaterialModals;
