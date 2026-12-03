import React, { FC, useEffect, useState } from "react";
import { uniqBy } from "lodash";
import { useDispatch, useSelector } from "react-redux";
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
  PatronSession,
  ArticleAccess,
  Residency,
  resolveArticleAccess
} from "../../core/utils/helpers/patron-session";
import { closeModals, selectOpenModalIds } from "../../core/modal.slice";
import { useModalButtonHandler } from "../../core/utils/modal";
import { Patron, Work } from "../../core/utils/types/entities";
import { useUrls } from "../../core/utils/url";
import { PeriodicalEdition } from "../../components/material/periodical/helper";
import ReservationFindOnShelfModals from "./ReservationFindOnShelfModals";
import { IssueSelection } from "./useSelectedIssue";

type ModalAccess =
  { kind: "allowed"; patron: Patron | null } | { kind: "denied" };

/**
 * Whether the modal that carries an action out can be shown to the visitor,
 * and the patron it then acts for.
 */
const resolveModalAccess = ({
  action,
  session,
  articleAccess
}: {
  action: MaterialAction;
  session: PatronSession;
  articleAccess: ArticleAccess;
}): ModalAccess => {
  switch (action.kind) {
    case "reserve-physical":
      return canActAsPatron(session)
        ? { kind: "allowed", patron: session.patron }
        : { kind: "denied" };
    case "order-digital-article":
    case "read-retriever-article":
      return articleAccess.kind === "granted"
        ? { kind: "allowed", patron: articleAccess.patron }
        : { kind: "denied" };
    case "loan-digital":
    case "open-external-link":
    case "unavailable":
      return { kind: "allowed", patron: getPatronOfSession(session) };
  }
};

/**
 * The action behind "reserve the first available edition": every edition of
 * the material type the reservation is for. Without a reservation being
 * switched it is the header's action.
 */
const resolveFirstAvailableAction = ({
  work,
  headerAction,
  reservationBeingSwitched
}: {
  work: Work;
  headerAction: MaterialAction;
  reservationBeingSwitched: MaterialActionOf<"reserve-physical"> | null;
}) => {
  if (!reservationBeingSwitched) {
    return headerAction;
  }

  const manifestationsByMaterialType = divideManifestationsByMaterialType(
    work.manifestations.all
  );
  const materialType = getMaterialType(reservationBeingSwitched.manifestations);

  return resolveMaterialAction(
    manifestationsByMaterialType[materialType] ??
      reservationBeingSwitched.manifestations
  );
};

type ActionModalsProps = {
  action: MaterialAction;
  access: ModalAccess;
  work: Work;
  residency: Residency;
  physicalAvailability: Loadable<AvailabilityV3[]>;
  selectedIssue: PeriodicalEdition | null;
  onSelectIssue: (issue: PeriodicalEdition) => void;
  onSwitchEdition: (reservation: MaterialActionOf<"reserve-physical">) => void;
};

/** The modals that carry one action out. */
const ActionModals: FC<ActionModalsProps> = ({
  action,
  access,
  work,
  residency,
  physicalAvailability,
  selectedIssue,
  onSelectIssue,
  onSwitchEdition
}) => {
  const patron = access.kind === "allowed" ? access.patron : null;

  switch (action.kind) {
    // Finding the material on the shelf is open to everyone.
    case "reserve-physical":
      return (
        <ReservationFindOnShelfModals
          action={action}
          patron={patron}
          physicalAvailability={physicalAvailability}
          selectedIssue={selectedIssue}
          onSelectIssue={onSelectIssue}
          onSwitchEdition={() => onSwitchEdition(action)}
          work={work}
        />
      );

    case "loan-digital":
      return (
        <OnlineInternalModal
          modalId={getModalIdOfAction(action)}
          workId={work.workId}
          loanableManifestation={action.loanableManifestation}
          patron={patron}
        />
      );

    case "order-digital-article":
      return (
        access.kind === "allowed" && (
          <DigitalModal
            modalId={getModalIdOfAction(action)}
            pid={action.manifestation.pid}
            workId={work.workId}
            patronEmail={patron?.emailAddress ?? ""}
          />
        )
      );

    case "read-retriever-article":
      return (
        access.kind === "allowed" && (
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
  const u = useUrls();
  const authUrl = u("authUrl");
  const dispatch = useDispatch();
  const { open, openGuarded } = useModalButtonHandler();
  const openModalIds = useSelector(selectOpenModalIds);
  // The reservation whose edition the patron is about to switch.
  const [reservationBeingSwitched, setReservationBeingSwitched] =
    useState<MaterialActionOf<"reserve-physical"> | null>(null);

  const firstAvailableAction = resolveFirstAvailableAction({
    work,
    headerAction,
    reservationBeingSwitched
  });
  const editionActions = editions.map(({ action }) => action);
  const actions = [headerAction, firstAvailableAction, ...editionActions];
  // A closed modal shows nothing, so only the open ones are rendered - and
  // most of the time none is open.
  const actionsWithOpenModal =
    openModalIds.length === 0
      ? []
      : uniqBy(actions, getMaterialActionKey).filter((action) =>
          getModalIdsOfAction(action).some((modalId) =>
            openModalIds.includes(modalId)
          )
        );

  const articleAccess = resolveArticleAccess({ session, residency });
  const getModalAccess = (action: MaterialAction) =>
    resolveModalAccess({ action, session, articleAccess });

  // A modal the visitor may not see can still be open, when a link names it.
  // It is closed again, so the page is not left locked behind nothing.
  const isKnownWhoTheVisitorIs = articleAccess.kind !== "loading";
  const openModalIdsThatCannotBeShown = isKnownWhoTheVisitorIs
    ? actionsWithOpenModal.flatMap((action) => {
        const modalId = getModalIdOfAction(action);
        const isOpen = modalId !== null && openModalIds.includes(modalId);
        const isDenied = getModalAccess(action).kind === "denied";

        return isOpen && isDenied ? [modalId] : [];
      })
    : [];

  useEffect(() => {
    if (openModalIdsThatCannotBeShown.length > 0) {
      dispatch(closeModals({ modalIds: openModalIdsThatCannotBeShown }));
    }
    // Keyed on the ids, which is all that decides what is closed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openModalIdsThatCannotBeShown.join()]);

  const handleReserveFirstAvailable = () => {
    const modalId = getModalIdOfAction(firstAvailableAction);

    if (modalId) {
      openGuarded({ authUrl, modalId, options: { replaceOpenModals: true } });
    }
  };

  return (
    <>
      {actionsWithOpenModal.map((action) => (
        <ActionModals
          key={getMaterialActionKey(action)}
          action={action}
          access={getModalAccess(action)}
          work={work}
          residency={residency}
          physicalAvailability={physicalAvailability}
          selectedIssue={issueSelection.getIssueOf(action)}
          onSelectIssue={(issue) => issueSelection.selectIssueOf(action, issue)}
          onSwitchEdition={(reservation) => {
            setReservationBeingSwitched(reservation);
            open(editionSwitchModalId());
          }}
        />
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
