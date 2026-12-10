import React from "react";
import { type WorkRecord } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { onlineInternalModalIdForRecord } from "./online-internal-modal-id";
import Modal from "../../core/utils/modal";
import { useText } from "../../core/utils/text";
import OnlineInternalModalBody from "./OnlineInternalModalBody";
import { WorkId } from "../../core/utils/types/ids";
import { getDigitalLoanableRecord } from "../../core/utils/helpers/record";

export type OnlineInternalModalProps = {
  record: WorkRecord;
  workId: WorkId;
  dataCy?: string;
};

const OnlineInternalModal = ({
  record,
  workId,
  dataCy
}: OnlineInternalModalProps) => {
  const t = useText();
  // Nothing opens a loan modal for a record we cannot lend.
  const loanableRecord = getDigitalLoanableRecord([record]);
  if (!loanableRecord) return null;

  return (
    <Modal
      modalId={onlineInternalModalIdForRecord(loanableRecord)}
      screenReaderModalDescriptionText={t(
        "onlineInternalModalScreenReaderDescriptionText"
      )}
      closeModalAriaLabelText={t("onlineInternalModalCloseAriaLabelText")}
      dataCy={dataCy || "online-internal-modal"}
      classNames="modal-cta"
    >
      <OnlineInternalModalBody
        loanableRecord={loanableRecord}
        workId={workId}
      />
    </Modal>
  );
};

export default OnlineInternalModal;
