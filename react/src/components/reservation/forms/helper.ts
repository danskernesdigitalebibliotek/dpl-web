import { type PatronChanges } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";

export type ModalReservationFormTextType =
  "email" | "sms" | "pickup" | "interestPeriod";

export const modalReservationFormId = (type: ModalReservationFormTextType) =>
  `modal-reservation-form-${type}`;

// Only the changed fields: v2 merges them with the patron FBS has.
export const constructPatronSaveData = ({
  type,
  value
}: {
  type: string;
  value: string;
}): PatronChanges | null => {
  switch (type) {
    case "email":
      return { emailAddress: value, receiveEmail: true };
    case "sms":
      return { phoneNumber: value, receiveSms: true };
    default:
      return null;
  }
};

type SaveText = {
  type: ModalReservationFormTextType;
  changedText: string;
  savedText?: string;
  updatePatron: (changes: PatronChanges) => void;
};

export const saveText = ({
  type,
  changedText,
  savedText,
  updatePatron
}: SaveText) => {
  const textDiffers = changedText !== savedText;
  const updatedPatronData = constructPatronSaveData({
    type,
    value: changedText
  });

  // If we cannot construct the updated patron data we do not want to save anything.
  if (!updatedPatronData) {
    throw new Error("Cannot construct updated patron data");
  }
  // If the text has not changed we do not want to save anything.
  if (!textDiffers) {
    return;
  }

  // Update patron data.
  updatePatron(updatedPatronData);
};

export function modalReservationFormSelectTypeIsInterestPeriod(
  type: ModalReservationFormTextType
): type is "interestPeriod" {
  return type === "interestPeriod";
}
