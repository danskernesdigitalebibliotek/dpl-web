import React from "react";
import Modal from "../../core/utils/modal";
import { useText } from "../../core/utils/text";
import { Manifestation, Patron, Work } from "../../core/utils/types/entities";
import { FaustId } from "../../core/utils/types/ids";
import { AvailabilityV3 } from "../../core/fbs/model";
import { Loadable } from "../../core/utils/helpers/loadable";
import { NonEmptyArray } from "../../core/utils/helpers/non-empty-array";
import { PeriodicalEdition } from "../material/periodical/helper";
import { ReservationModalBody } from "./ReservationModalBody";

export type ReservationModalProps = {
  modalId: string;
  selectedManifestations: NonEmptyArray<Manifestation>;
  faustIds: FaustId[];
  selectedPeriodical: PeriodicalEdition | null;
  physicalAvailability: Loadable<AvailabilityV3[]>;
  patron: Patron;
  onSwitchEdition: () => void;
  work: Work;
  dataCy: string;
};

const ReservationModal = ({
  modalId,
  selectedManifestations,
  faustIds,
  selectedPeriodical,
  physicalAvailability,
  patron,
  onSwitchEdition,
  work,
  dataCy
}: ReservationModalProps) => {
  const t = useText();

  return (
    <Modal
      modalId={modalId}
      screenReaderModalDescriptionText={t(
        "reservationModalScreenReaderModalDescriptionText"
      )}
      closeModalAriaLabelText={t("reservationModalCloseModalAriaLabelText")}
      dataCy={dataCy}
      classNames="modal--reservation"
    >
      <ReservationModalBody
        modalId={modalId}
        selectedManifestations={selectedManifestations}
        faustIds={faustIds}
        selectedPeriodical={selectedPeriodical}
        physicalAvailability={physicalAvailability}
        patron={patron}
        onSwitchEdition={onSwitchEdition}
        work={work}
      />
    </Modal>
  );
};

export default ReservationModal;
