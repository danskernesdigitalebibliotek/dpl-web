import React from "react";
import { type Patron } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { useText } from "../../../core/utils/text";
import ModalReservationFormText from "./ModalReservationFormText";

export interface EmailModalProps {
  patron: Patron;
}

const EmailModal = ({ patron: { emailAddress } }: EmailModalProps) => {
  const t = useText();
  return (
    <ModalReservationFormText
      type="email"
      defaultText={emailAddress}
      header={{
        title: t("modalReservationFormEmailHeaderTitleText"),
        description: [t("modalReservationFormEmailHeaderDescriptionText")]
      }}
      inputField={{
        label: t("modalReservationFormEmailInputFieldLabelText"),
        description: t("modalReservationFormEmailInputFieldDescriptionText")
      }}
    />
  );
};

export default EmailModal;
