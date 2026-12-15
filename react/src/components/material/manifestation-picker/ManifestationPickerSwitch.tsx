import React from "react";
import { getManifestationPublicationYear } from "../../../core/utils/helpers/general";
import { useModalButtonHandler } from "../../../core/utils/modal";
import { useText } from "../../../core/utils/text";
import {
  getSwitchManifestationTextKey,
  ManifestationPicker,
  manifestationPickerModalId
} from "./manifestation-picker-helpers";
import { UIManifestationPickerSwitch } from "./UIManifestationPickerSwitch";
import { Manifestation } from "../../../core/utils/types/entities";

type ManifestationPickerSwitchProps = {
  selectedManifestation: Manifestation;
  picker: ManifestationPicker | null;
};

/**
 * The selected article's year, with a link to the picker when there is
 * something to switch to.
 */
export const ManifestationPickerSwitch = ({
  selectedManifestation,
  picker
}: ManifestationPickerSwitchProps) => {
  const t = useText();
  const { open } = useModalButtonHandler();

  const year =
    getManifestationPublicationYear(selectedManifestation) ??
    t("detailsListFirstEditionYearUnknownText");

  return picker ? (
    <UIManifestationPickerSwitch
      kind="switchable"
      year={year}
      switchText={t(getSwitchManifestationTextKey(picker.mode))}
      onSwitch={() => open(manifestationPickerModalId)}
    />
  ) : (
    <UIManifestationPickerSwitch kind="fixed" year={year} />
  );
};
