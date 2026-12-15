import React, { useState, FC } from "react";
import clsx from "clsx";
import { useConfig } from "../../../core/utils/config";
import { useText } from "../../../core/utils/text";
import TextInput from "../../../components/forms/input/TextInput";

interface PincodeSectionProps {
  changePincode: (newPin: string | null) => void;
  required: boolean;
  isFlex?: boolean;
  setIsPinValid: React.Dispatch<React.SetStateAction<boolean>>;
}

const PincodeSection: FC<PincodeSectionProps> = ({
  changePincode,
  required,
  isFlex = false,
  setIsPinValid
}) => {
  const t = useText();
  const config = useConfig();

  const pincodeLengthMin = parseInt(config("pincodeLengthMinConfig"), 10);
  const pincodeLengthMax = parseInt(config("pincodeLengthMaxConfig"), 10);
  const [pincode, setPincode] = useState<string>("");
  const [confirmPincode, setConfirmPincode] = useState<string>("");

  const getPincodeStatus = (newPincode: string, newConfirmPincode: string) => {
    if (!newPincode || !newConfirmPincode) {
      return "incomplete";
    }
    if (
      newPincode.length > pincodeLengthMax ||
      newPincode.length < pincodeLengthMin
    ) {
      return "invalidLength";
    }
    if (newPincode !== newConfirmPincode) {
      return "notTheSame";
    }
    return "valid";
  };

  const pincodeStatus = getPincodeStatus(pincode, confirmPincode);
  let pincodeValidation = "";
  if (pincodeStatus === "invalidLength") {
    pincodeValidation = t("patronPagePincodeTooShortValidationText", {
      placeholders: {
        "@pincodeLengthMin": pincodeLengthMin,
        "@pincodeLengthMax": pincodeLengthMax
      }
    });
  }
  if (pincodeStatus === "notTheSame") {
    pincodeValidation = t("patronPagePincodesNotTheSameText");
  }

  const updatePincodes = (newPincode: string, newConfirmPincode: string) => {
    setPincode(newPincode);
    setConfirmPincode(newConfirmPincode);
    const newStatus = getPincodeStatus(newPincode, newConfirmPincode);
    // Only a validated pincode is passed on to be saved.
    changePincode(newStatus === "valid" ? newConfirmPincode : null);
    // Validity is kept while a field is empty, as nothing can be checked.
    if (newStatus !== "incomplete") {
      setIsPinValid(newStatus === "valid");
    }
  };

  return (
    <section data-cy="pincode-section" className="create-patron-page__row">
      <div
        className={clsx([
          { "dpl-pincode-container": !isFlex },
          { "dpl-input__flex": isFlex }
        ])}
      >
        <TextInput
          className="patron__input patron__input--desktop"
          id="pincode-input"
          type="password"
          pattern="[0-9]*"
          required={required}
          inputmode="numeric"
          onChange={(newPin) => updatePincodes(newPin, confirmPincode)}
          value={pincode}
          label={t("patronPagePincodeLabelText")}
          validation={pincodeValidation}
          description={t("pincodeSectionDescriptionText")}
        />
        <TextInput
          className="patron__input patron__input--desktop"
          id="pincode-confirm-input"
          pattern="[0-9]*"
          required={required}
          inputmode="numeric"
          type="password"
          onChange={(newPin) => updatePincodes(pincode, newPin)}
          value={confirmPincode}
          label={t("patronPageConfirmPincodeLabelText")}
          description={t("pincodeSectionDescriptionText")}
        />
      </div>
    </section>
  );
};

export default PincodeSection;
