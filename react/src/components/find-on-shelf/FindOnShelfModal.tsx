import * as React from "react";
import { FC } from "react";
import Modal from "../../core/utils/modal";
import { Manifestation, Work } from "../../core/utils/types/entities";
import { FaustId } from "../../core/utils/types/ids";
import { PeriodicalEdition } from "../material/periodical/helper";
import FindOnShelfModalBody from "./FindOnShelfModalBody";
import { useText } from "../../core/utils/text";

export interface FindOnShelfModalProps {
  modalId: string;
  manifestations: Manifestation[];
  faustIds: FaustId[];
  issueRecordId: FaustId | null;
  workTitle: string;
  authors: Work["creators"];
  selectedPeriodical: PeriodicalEdition | null;
  setSelectedPeriodical: (selectedPeriodical: PeriodicalEdition) => void;
}

const FindOnShelfModal: FC<FindOnShelfModalProps> = ({
  modalId,
  manifestations,
  faustIds,
  issueRecordId,
  workTitle,
  authors,
  selectedPeriodical,
  setSelectedPeriodical
}) => {
  const t = useText();

  return (
    <Modal
      modalId={modalId}
      screenReaderModalDescriptionText={t(
        "findOnShelfModalScreenReaderModalDescriptionText"
      )}
      closeModalAriaLabelText={t("findOnShelfModalCloseModalAriaLabelText")}
      classNames="modal-details modal-find-on-shelf"
    >
      <FindOnShelfModalBody
        manifestations={manifestations}
        faustIds={faustIds}
        issueRecordId={issueRecordId}
        workTitle={workTitle}
        authors={authors}
        selectedPeriodical={selectedPeriodical}
        setSelectedPeriodical={setSelectedPeriodical}
      />
    </Modal>
  );
};

export default FindOnShelfModal;
