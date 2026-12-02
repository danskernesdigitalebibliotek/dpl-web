import React from "react";
import { onlineInternalModalId } from "../../core/utils/helpers/modal-ids";
import Modal from "../../core/utils/modal";
import { useText } from "../../core/utils/text";
import OnlineInternalModalBody from "./OnlineInternalModalBody";
import { WorkId } from "../../core/utils/types/ids";
import { DigitalLoanableManifestation } from "../../core/utils/helpers/digital-loanable-manifestation";

export type OnlineInternalModalProps = {
  loanableManifestation: DigitalLoanableManifestation;
  workId: WorkId;
  dataCy?: string;
};

const OnlineInternalModal = ({
  loanableManifestation,
  workId,
  dataCy
}: OnlineInternalModalProps) => {
  const t = useText();

  return (
    <Modal
      modalId={onlineInternalModalId(loanableManifestation)}
      screenReaderModalDescriptionText={t(
        "onlineInternalModalScreenReaderDescriptionText"
      )}
      closeModalAriaLabelText={t("onlineInternalModalCloseAriaLabelText")}
      dataCy={dataCy || "online-internal-modal"}
      classNames="modal-cta"
    >
      <OnlineInternalModalBody
        loanableManifestation={loanableManifestation}
        workId={workId}
      />
    </Modal>
  );
};

export default OnlineInternalModal;
