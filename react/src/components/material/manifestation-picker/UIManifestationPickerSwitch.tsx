import React from "react";
import VariousIcon from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/Various.svg";
import { useText } from "../../../core/utils/text";

export type UIManifestationPickerSwitchProps =
  | { kind: "fixed"; year: string }
  | {
      kind: "switchable";
      year: string;
      switchText: string;
      onSwitch: () => void;
    };

/**
 * The selected manifestation in short, e.g. "Edition: 2024".
 */
export const UIManifestationPickerSwitch = (
  props: UIManifestationPickerSwitchProps
) => {
  const t = useText();

  return (
    <p
      className="manifestation-picker-switch"
      data-cy="manifestation-picker-switch"
    >
      <img
        className="manifestation-picker-switch__icon"
        src={VariousIcon}
        alt=""
      />
      <span>
        <span className="manifestation-picker-switch__label">
          {t("manifestationPickerSwitchLabelText")}:
        </span>{" "}
        <strong className="manifestation-picker-switch__value">
          {props.year}
        </strong>
      </span>
      {props.kind === "switchable" && (
        <button
          type="button"
          className="manifestation-picker-switch__button"
          aria-haspopup="dialog"
          onClick={props.onSwitch}
          data-cy="manifestation-picker-switch-button"
        >
          {props.switchText}
        </button>
      )}
    </p>
  );
};
