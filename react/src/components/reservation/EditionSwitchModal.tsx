import React from "react";
import { AvailabilityV3 } from "../../core/fbs/model";
import Modal from "../../core/utils/modal";
import { useText } from "../../core/utils/text";
import { Work } from "../../core/utils/types/entities";
import { editionSwitchModalId } from "../../core/utils/helpers/modal-ids";
import { Loadable } from "../../core/utils/helpers/loadable";
import { Edition } from "../../core/utils/helpers/material-action";
import { PatronSession } from "../../core/utils/helpers/patron-session";
import { Residency } from "../../core/utils/usePatronSession";
import { Button } from "../Buttons/Button";
import { materialIsFiction } from "../../core/utils/helpers/general";
import EditionList from "../material/EditionList";

export type EditionSwitchModalProps = {
  work: Work;
  editions: Edition[];
  session: PatronSession;
  residency: Residency;
  physicalAvailability: Loadable<AvailabilityV3[]>;
  onReserveFirstAvailable: () => void;
};

/** Lets a patron who is making a reservation pick another edition. */
const EditionSwitchModal = ({
  work,
  editions,
  session,
  residency,
  physicalAvailability,
  onReserveFirstAvailable
}: EditionSwitchModalProps) => {
  const t = useText();

  const editionButtonText = materialIsFiction(work)
    ? t("editionSwitchButtonFictionText")
    : t("editionSwitchButtonNonFictionText");

  return (
    <Modal
      modalId={editionSwitchModalId()}
      screenReaderModalDescriptionText={t(
        "editionSwitchModalScreenReaderDescriptionText"
      )}
      closeModalAriaLabelText={t("editionSwitchModalCloseAriaLabelText")}
      dataCy="edition-switch-modal"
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
                onClick={onReserveFirstAvailable}
              />
            </div>
            <EditionList
              editions={editions}
              placement="edition-picker"
              physicalAvailability={physicalAvailability}
              session={session}
              residency={residency}
              workId={work.workId}
            />
          </div>
        </div>
      </section>
    </Modal>
  );
};

export default EditionSwitchModal;
