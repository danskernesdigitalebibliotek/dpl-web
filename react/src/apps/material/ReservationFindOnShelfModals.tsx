import React from "react";
import FindOnShelfModal from "../../components/find-on-shelf/FindOnShelfModal";
import { PeriodicalEdition } from "../../components/material/periodical/helper";
import ReservationModal from "../../components/reservation/ReservationModal";
import { AvailabilityV3 } from "../../core/fbs/model";
import { Loadable } from "../../core/utils/helpers/loadable";
import { getManifestationTitle } from "../../core/utils/helpers/manifestation-fields";
import { MaterialActionOf } from "../../core/utils/helpers/material-action";
import {
  getFindOnShelfModalId,
  getModalIdOfAction
} from "../../core/utils/helpers/modal-ids";
import {
  canActAsPatron,
  PatronSession
} from "../../core/utils/helpers/patron-session";
import { getWorkTitle } from "../../core/utils/helpers/work";
import { Work } from "../../core/utils/types/entities";

export type ReservationFindOnShelfModalsProps = {
  action: MaterialActionOf<"reserve-physical">;
  session: PatronSession;
  physicalAvailability: Loadable<AvailabilityV3[]>;
  selectedIssue: PeriodicalEdition | null;
  onSelectIssue: (issue: PeriodicalEdition) => void;
  onSwitchEdition: () => void;
  work: Work;
};

/** The two modals behind the buttons of a physical material. */
const ReservationFindOnShelfModals: React.FC<
  ReservationFindOnShelfModalsProps
> = ({
  action,
  session,
  physicalAvailability,
  selectedIssue,
  onSelectIssue,
  onSwitchEdition,
  work
}) => {
  const { manifestations, faustIds } = action;
  // A reservation of several editions is presented as one of the work.
  const singleEdition = manifestations.length === 1 ? manifestations[0] : null;

  return (
    <>
      {canActAsPatron(session) && (
        <ReservationModal
          modalId={getModalIdOfAction(action)}
          selectedManifestations={manifestations}
          faustIds={faustIds}
          selectedPeriodical={selectedIssue}
          physicalAvailability={physicalAvailability}
          patron={session.patron}
          onSwitchEdition={onSwitchEdition}
          work={work}
          dataCy={
            singleEdition ? "reservation-modal" : "reservation-modal-parallel"
          }
        />
      )}
      <FindOnShelfModal
        modalId={getFindOnShelfModalId(action)}
        manifestations={manifestations}
        faustIds={faustIds}
        workTitle={
          singleEdition
            ? getManifestationTitle(singleEdition)
            : getWorkTitle(work)
        }
        authors={singleEdition ? singleEdition.creators : work.creators}
        selectedPeriodical={selectedIssue}
        setSelectedPeriodical={onSelectIssue}
      />
    </>
  );
};

export default ReservationFindOnShelfModals;
