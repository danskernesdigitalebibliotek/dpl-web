import React from "react";
import {
  type Work,
  type WorkRecord
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import ReservationModal from "../../components/reservation/ReservationModal";
import FindOnShelfModal from "../../components/find-on-shelf/FindOnShelfModal";
import { isAnonymous, isBlocked } from "../../core/utils/helpers/user";
import { PatronV5 } from "../../core/fbs/model";
import { PeriodicalEdition } from "../../components/material/periodical/helper";

export interface ReservationFindOnShelfModalsProps {
  patron: PatronV5 | undefined;
  records: readonly WorkRecord[];
  selectedPeriodical: PeriodicalEdition | null;
  setSelectedPeriodical: React.Dispatch<
    React.SetStateAction<PeriodicalEdition | null>
  >;
  work: Work;
}

const ReservationFindOnShelfModals: React.FC<
  ReservationFindOnShelfModalsProps
> = ({ patron, records, selectedPeriodical, setSelectedPeriodical, work }) => {
  const isUserBlocked = !!(patron && isBlocked(patron));
  const title = records.length > 1 ? work.title : records[0].displayTitle;
  const authors = records.length > 1 ? work.creators : records[0].creators;

  return (
    <>
      {!isAnonymous() && !isUserBlocked && (
        <ReservationModal
          selectedRecords={records}
          selectedPeriodical={selectedPeriodical}
          work={work}
          dataCy={records.length > 1 ? "reservation-modal-parallel" : undefined}
        />
      )}
      <FindOnShelfModal
        records={records}
        workTitle={title}
        authors={authors}
        selectedPeriodical={selectedPeriodical}
        setSelectedPeriodical={setSelectedPeriodical}
      />
    </>
  );
};

export default ReservationFindOnShelfModals;
