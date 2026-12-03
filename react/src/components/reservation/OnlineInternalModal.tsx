import React from "react";
import Modal from "../../core/utils/modal";
import { useText } from "../../core/utils/text";
import OnlineInternalModalBody from "./OnlineInternalModalBody";
import { Patron } from "../../core/utils/types/entities";
import { WorkId } from "../../core/utils/types/ids";
import { DigitalLoanableManifestation } from "../../core/utils/helpers/digital-loanable-manifestation";

export type OnlineInternalModalProps = {
  modalId: string;
  loanableManifestation: DigitalLoanableManifestation;
  workId: WorkId;
  /** Who is notified about a reservation, when their record is known. */
  patron: Patron | null;
};

const OnlineInternalModal = ({
  modalId,
  loanableManifestation,
  workId,
  patron
}: OnlineInternalModalProps) => {
  const t = useText();

  return (
    <Modal
      modalId={modalId}
      screenReaderModalDescriptionText={t(
        "onlineInternalModalScreenReaderDescriptionText"
      )}
      closeModalAriaLabelText={t("onlineInternalModalCloseAriaLabelText")}
      dataCy="online-internal-modal"
      classNames="modal-cta"
    >
      <OnlineInternalModalBody
        modalId={modalId}
        loanableManifestation={loanableManifestation}
        workId={workId}
        patron={patron}
      />
    </Modal>
  );
};

export default OnlineInternalModal;
