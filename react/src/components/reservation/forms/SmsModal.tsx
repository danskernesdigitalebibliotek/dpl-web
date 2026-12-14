import React from "react";
import { type Patron } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { useText } from "../../../core/utils/text";
import ModalReservationFormText from "./ModalReservationFormText";

export interface SmsModalProps {
  patron: Patron;
}

const SmsModal = ({ patron: { phoneNumber } }: SmsModalProps) => {
  const t = useText();
  return (
    <ModalReservationFormText
      type="sms"
      defaultText={phoneNumber}
      header={{
        title: t("modalReservationFormSmsHeaderTitleText"),
        description: [t("modalReservationFormSmsHeaderDescriptionText")]
      }}
      inputField={{
        label: t("modalReservationFormSmsInputFieldLabelText"),
        description: t("modalReservationFormSmsInputFieldDescriptionText")
      }}
    />
  );
};

export default SmsModal;
