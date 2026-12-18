import { ReactComponent as VariousIcon } from "../../../../public/icons/collection/Various.svg";

export type ManifestationPickerSwitchProps = {
  year: string;
  // Without it there is nothing to switch to, and no button.
  switchText?: string;
};

const ManifestationPickerSwitch = ({
  year,
  switchText,
}: ManifestationPickerSwitchProps) => (
  <p className="manifestation-picker-switch">
    <VariousIcon
      className="manifestation-picker-switch__icon"
      aria-hidden="true"
    />
    <span>
      <span className="manifestation-picker-switch__label">Udgave:</span>{" "}
      <strong className="manifestation-picker-switch__value">{year}</strong>
    </span>
    {switchText && (
      <button
        type="button"
        className="manifestation-picker-switch__button"
        aria-haspopup="dialog"
      >
        {switchText}
      </button>
    )}
  </p>
);

export default ManifestationPickerSwitch;
