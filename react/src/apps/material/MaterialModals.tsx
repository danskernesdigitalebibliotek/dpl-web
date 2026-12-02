import React, { FC } from "react";
import { uniqBy } from "lodash";
import { useSelector } from "react-redux";
import DigitalModal from "../../components/material/digital-modal/DigitalModal";
import { Edition } from "../../components/material/EditionList";
import { PeriodicalEdition } from "../../components/material/periodical/helper";
import RetrieverModal from "../../components/material/retriever/RetrieverModal";
import EditionSwitchModal from "../../components/reservation/EditionSwitchModal";
import OnlineInternalModal from "../../components/reservation/OnlineInternalModal";
import { AvailabilityV3 } from "../../core/fbs/model";
import {
  getMaterialActionKey,
  getModalIdsOfAction,
  MaterialAction
} from "../../core/utils/helpers/material-action";
import { ModalIdsProps } from "../../core/utils/modal";
import { Loadable } from "../../core/utils/helpers/physical-reservation";
import { Work } from "../../core/utils/types/entities";
import {
  canActAsPatron,
  PatronSession,
  Residency
} from "../../core/utils/usePatronSession";
import ReservationFindOnShelfModals from "./ReservationFindOnShelfModals";

type ReservePhysicalAction = Extract<
  MaterialAction,
  { kind: "reserve-physical" }
>;

type MaterialModalsProps = {
  work: Work;
  /** Every action a button on the page can carry out. */
  actions: MaterialAction[];
  editions: Edition[];
  session: PatronSession;
  residency: Residency;
  physicalAvailability: Loadable<AvailabilityV3[]>;
  selectedPeriodical: PeriodicalEdition | null;
  setSelectedPeriodical: (selectedPeriodical: PeriodicalEdition) => void;
  onSwitchEdition: (reservation: ReservePhysicalAction) => void;
  onReserveFirstAvailable: () => void;
};

/**
 * The modals behind the buttons of the material page. They are derived from
 * the same actions as the buttons, so a button always has a modal to open.
 */
const MaterialModals: FC<MaterialModalsProps> = ({
  work,
  actions,
  editions,
  session,
  residency,
  physicalAvailability,
  selectedPeriodical,
  setSelectedPeriodical,
  onSwitchEdition,
  onReserveFirstAvailable
}) => {
  const { workId } = work;
  const { modalIds: openModalIds } = useSelector(
    (state: ModalIdsProps) => state.modal
  );
  // A closed modal shows nothing, so only the open ones are rendered.
  const distinctActions = uniqBy(actions, getMaterialActionKey);
  const actionsWithOpenModal = distinctActions.filter((action) =>
    getModalIdsOfAction(action).some((modalId) =>
      openModalIds.includes(modalId)
    )
  );

  const renderModals = (action: MaterialAction) => {
    switch (action.kind) {
      case "reserve-physical":
        return (
          <ReservationFindOnShelfModals
            session={session}
            manifestations={action.manifestations}
            physicalAvailability={physicalAvailability}
            selectedPeriodical={selectedPeriodical}
            setSelectedPeriodical={setSelectedPeriodical}
            onSwitchEdition={() => onSwitchEdition(action)}
            work={work}
          />
        );

      case "loan-digital":
        return (
          <OnlineInternalModal
            workId={workId}
            loanableManifestation={action.loanableManifestation}
          />
        );

      case "order-digital-article":
        return (
          canActAsPatron(session) && (
            <DigitalModal
              pid={action.manifestation.pid}
              workId={workId}
              patronEmail={session.patron?.emailAddress ?? ""}
            />
          )
        );

      case "read-retriever-article":
        return (
          canActAsPatron(session) && (
            <RetrieverModal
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
        onReserveFirstAvailable={onReserveFirstAvailable}
      />
    </>
  );
};

export default MaterialModals;
