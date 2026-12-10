import React from "react";
import VariousIcon from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/Various.svg";
import { useText } from "../../../core/utils/text";

export type UIManifestationLineProps =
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
export const UIManifestationLine = (props: UIManifestationLineProps) => {
  const t = useText();

  return (
    <p className="manifestation-line" data-cy="manifestation-line">
      <img className="manifestation-line__icon" src={VariousIcon} alt="" />
      <span>
        <span className="manifestation-line__label">
          {t("manifestationLineLabelText")}:
        </span>{" "}
        <strong className="manifestation-line__value">{props.year}</strong>
      </span>
      {props.kind === "switchable" && (
        <button
          type="button"
          className="manifestation-line__switch"
          aria-haspopup="dialog"
          onClick={props.onSwitch}
          data-cy="manifestation-line-switch"
        >
          {props.switchText}
        </button>
      )}
    </p>
  );
};
