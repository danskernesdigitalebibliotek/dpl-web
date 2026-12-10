import FocusTrap from "focus-trap-react";
import React from "react";
import { type FailureReason } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { useText } from "../../core/utils/text";
import { Button } from "../Buttons/Button";

type ReservationErrorProps = {
  reason: FailureReason;
  onClose: () => void;
};

const ReservationError: React.FC<ReservationErrorProps> = ({
  reason,
  onClose
}) => {
  const t = useText();

  const handleErrorText = () => {
    // v2 reports already_reserved when any record of the batch is reserved.
    if (reason === "already_reserved") {
      return {
        title: t("alreadyReservedText"),
        description: "",
        buttonText: t("closeText")
      };
    }
    return {
      title: t("reservationErrorsTitleText"),
      description: t("reservationErrorsDescriptionText"),
      buttonText: t("tryAginButtonText")
    };
  };

  const reservationErrorInfo = handleErrorText();

  return (
    <FocusTrap
      focusTrapOptions={{
        allowOutsideClick: true
      }}
    >
      <section className="reservation-modal reservation-error">
        <h2 className="text-header-h3 pb-48">{reservationErrorInfo.title}</h2>
        {reservationErrorInfo.description && (
          <p className="text-body-medium-regular pb-48">
            {reservationErrorInfo.description}
          </p>
        )}
        <Button
          classNames="reservation-modal__confirm-button"
          label={reservationErrorInfo.buttonText}
          buttonType="none"
          disabled={false}
          collapsible={false}
          size="small"
          variant="filled"
          onClick={onClose}
        />
      </section>
    </FocusTrap>
  );
};

export default ReservationError;
