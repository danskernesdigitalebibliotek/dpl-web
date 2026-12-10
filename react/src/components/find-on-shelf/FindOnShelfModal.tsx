import * as React from "react";
import { FC } from "react";
import { type WorkRecord } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import Modal from "../../core/utils/modal";
import { getFaustIds } from "../../core/utils/helpers/record";
import { FaustId } from "../../core/utils/types/ids";
import { PeriodicalEdition } from "../material/periodical/helper";
import FindOnShelfModalBody from "./FindOnShelfModalBody";
import { useText } from "../../core/utils/text";
import { constructModalId } from "../../core/utils/helpers/modal-helpers";

export const findOnShelfModalId = (faustIds: FaustId[]) => {
  return constructModalId("find-on-shelf-modal", faustIds.sort());
};

export interface FindOnShelfModalProps {
  records: readonly WorkRecord[];
  workTitle: string;
  authors: readonly string[];
  selectedPeriodical: PeriodicalEdition | null;
  setSelectedPeriodical: (selectedPeriodical: PeriodicalEdition) => void;
  blacklistedPickupBranchesConfig?: string;
  previouslySelectedMaterialType?: string;
}

const FindOnShelfModal: FC<FindOnShelfModalProps> = ({
  records,
  workTitle,
  authors,
  selectedPeriodical,
  setSelectedPeriodical
}) => {
  const t = useText();
  // If this modal is for all manifestations per material type, use all manifestations'
  // faust ids to create the modal id.
  const faustIds = getFaustIds(records);
  const modalId = `${findOnShelfModalId(faustIds)}`;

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
        records={records}
        workTitle={workTitle}
        authors={authors}
        selectedPeriodical={selectedPeriodical}
        setSelectedPeriodical={setSelectedPeriodical}
      />
    </Modal>
  );
};

export default FindOnShelfModal;
