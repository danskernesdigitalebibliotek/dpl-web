import React from "react";
import { first } from "lodash";
import FindOnShelfModal from "../../components/find-on-shelf/FindOnShelfModal";
import { PeriodicalEdition } from "../../components/material/periodical/helper";
import ReservationModal from "../../components/reservation/ReservationModal";
import { AvailabilityV3 } from "../../core/fbs/model";
import { getManifestationTitle } from "../../core/utils/helpers/manifestation-fields";
import { Loadable } from "../../core/utils/helpers/physical-reservation";
import { getWorkTitle } from "../../core/utils/helpers/work";
import { Manifestation, Work } from "../../core/utils/types/entities";
import {
  canActAsPatron,
  PatronSession
} from "../../core/utils/usePatronSession";

export type ReservationFindOnShelfModalsProps = {
  session: PatronSession;
  manifestations: Manifestation[];
  physicalAvailability: Loadable<AvailabilityV3[]>;
  selectedPeriodical: PeriodicalEdition | null;
  setSelectedPeriodical: (selectedPeriodical: PeriodicalEdition) => void;
  onSwitchEdition: () => void;
  work: Work;
};

/** The two modals behind the buttons of a physical material. */
const ReservationFindOnShelfModals: React.FC<
  ReservationFindOnShelfModalsProps
> = ({
  session,
  manifestations,
  physicalAvailability,
  selectedPeriodical,
  setSelectedPeriodical,
  onSwitchEdition,
  work
}) => {
  const coversSeveralEditions = manifestations.length > 1;
  const firstManifestation = first(manifestations);
  const title =
    coversSeveralEditions || !firstManifestation
      ? getWorkTitle(work)
      : getManifestationTitle(firstManifestation);
  const authors =
    coversSeveralEditions || !firstManifestation
      ? work.creators
      : firstManifestation.creators;

  return (
    <>
      {canActAsPatron(session) && (
        <ReservationModal
          selectedManifestations={manifestations}
          selectedPeriodical={selectedPeriodical}
          physicalAvailability={physicalAvailability}
          patron={session.patron}
          onSwitchEdition={onSwitchEdition}
          work={work}
          dataCy={
            coversSeveralEditions ? "reservation-modal-parallel" : undefined
          }
        />
      )}
      <FindOnShelfModal
        manifestations={manifestations}
        workTitle={title}
        authors={authors}
        selectedPeriodical={selectedPeriodical}
        setSelectedPeriodical={setSelectedPeriodical}
      />
    </>
  );
};

export default ReservationFindOnShelfModals;
