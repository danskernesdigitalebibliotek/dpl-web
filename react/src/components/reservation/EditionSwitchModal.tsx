import React from "react";
import { type Work } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import Modal from "../../core/utils/modal";
import { useText } from "../../core/utils/text";
import MaterialMainfestationItem from "../material/MaterialMainfestationItem";
import { editionSwitchModalId } from "../../apps/material/helper";
import { Button } from "../Buttons/Button";

export type EditionSwitchModalProps = {
  work: Work;
  handleReserveFirstAvailable: () => void;
  dataCy?: string;
};

const EditionSwitchModal = ({
  work,
  handleReserveFirstAvailable,
  dataCy
}: EditionSwitchModalProps) => {
  const t = useText();

  const editionButtonText = work.isFiction
    ? t("editionSwitchButtonFictionText")
    : t("editionSwitchButtonNonFictionText");

  return (
    <Modal
      modalId={editionSwitchModalId()}
      screenReaderModalDescriptionText={t(
        "editionSwitchModalScreenReaderDescriptionText"
      )}
      closeModalAriaLabelText={t("editionSwitchModalCloseAriaLabelText")}
      dataCy={dataCy || "edition-switch-modal"}
    >
      <section className="reservation-modal reservation-modal--edition-switch">
        <header className="reservation-modal-header">
          <div className="reservation-modal-description">
            <h2 className="text-header-h2 mt-22 mb-8">
              {t("editionSwitchModalTitleText")}
            </h2>
            <p className="text-body-medium-regular">
              {t("editionSwitchModalDescriptionText")}
            </p>
          </div>
        </header>
        <div>
          <div className="edition-switch-list">
            <div className="reservation-modal-submit">
              <Button
                dataCy="edition-switch-first-available-button"
                label={editionButtonText}
                buttonType="none"
                variant="filled"
                collapsible={false}
                size="small"
                onClick={handleReserveFirstAvailable}
              />
            </div>
            {work.editions.map((record) => {
              return (
                <MaterialMainfestationItem
                  key={record.pid}
                  record={record}
                  workId={work.id}
                  isEditionPicker
                />
              );
            })}
          </div>
        </div>
      </section>
    </Modal>
  );
};

export default EditionSwitchModal;
