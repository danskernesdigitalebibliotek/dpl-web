import React from "react";
import { reservationModalId } from "../../apps/material/helper";
import {
  type Work,
  type WorkRecord
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { getFaustIds } from "../../core/utils/helpers/record";
import Modal from "../../core/utils/modal";
import { useText } from "../../core/utils/text";
import { PeriodicalEdition } from "../material/periodical/helper";
import { ReservationModalBody } from "./ReservationModalBody";

export type ReservationModalProps = {
  selectedRecords: readonly WorkRecord[];
  selectedPeriodical?: PeriodicalEdition | null;
  work: Work;
  dataCy?: string;
};

const ReservationModal = ({
  selectedRecords,
  selectedPeriodical = null,
  work,
  dataCy
}: ReservationModalProps) => {
  const t = useText();
  const faustIds = getFaustIds(selectedRecords);

  // If this modal shows all manifestations per material type, differentiate the ID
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
        selectedRecords={selectedRecords}
        selectedPeriodical={selectedPeriodical}
        work={work}
      />
    </Modal>
  );
};

export default ReservationModal;
