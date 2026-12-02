import React from "react";
import { reservationModalId } from "../../core/utils/helpers/modal-ids";
import { getAllFaustIds } from "../../core/utils/helpers/general";
import Modal from "../../core/utils/modal";
import { useText } from "../../core/utils/text";
import { Manifestation, Patron, Work } from "../../core/utils/types/entities";
import { AvailabilityV3 } from "../../core/fbs/model";
import { Loadable } from "../../core/utils/helpers/physical-reservation";
import { PeriodicalEdition } from "../material/periodical/helper";
import { ReservationModalBody } from "./ReservationModalBody";

export type ReservationModalProps = {
  selectedManifestations: Manifestation[];
  selectedPeriodical?: PeriodicalEdition | null;
  physicalAvailability: Loadable<AvailabilityV3[]>;
  patron: Patron | null;
  onSwitchEdition: () => void;
  work: Work;
  dataCy?: string;
};

const ReservationModal = ({
  selectedManifestations,
  selectedPeriodical = null,
  physicalAvailability,
  patron,
  onSwitchEdition,
  work,
  dataCy
}: ReservationModalProps) => {
  const t = useText();
  const faustIds = getAllFaustIds(selectedManifestations);

  return (
    <Modal
      modalId={reservationModalId(faustIds)}
      screenReaderModalDescriptionText={t(
        "reservationModalScreenReaderModalDescriptionText"
      )}
      closeModalAriaLabelText={t("reservationModalCloseModalAriaLabelText")}
      dataCy={dataCy || "reservation-modal"}
      classNames="modal--reservation"
    >
      <ReservationModalBody
        selectedManifestations={selectedManifestations}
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
