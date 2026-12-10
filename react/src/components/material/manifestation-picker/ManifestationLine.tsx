import React from "react";
import { MaterialTypeSelection } from "../../../apps/material/helper";
import { getManifestationPublicationYear } from "../../../core/utils/helpers/general";
import { useModalButtonHandler } from "../../../core/utils/modal";
import { useText } from "../../../core/utils/text";
import {
  getSwitchManifestationTextKey,
  ManifestationPicker,
  manifestationPickerModalId
} from "./resolveManifestationPicker";
import { UIManifestationLine } from "./UIManifestationLine";

type ManifestationLineProps = {
  selection: MaterialTypeSelection;
  picker: ManifestationPicker | null;
};

/**
 * The selected article's year, with a link to the picker when there is
 * something to switch to.
 */
export const ManifestationLine = ({
  selection,
  picker
}: ManifestationLineProps) => {
  const t = useText();
  const { open } = useModalButtonHandler();

  if (selection.kind !== "article") {
    return null;
  }

  const year =
    getManifestationPublicationYear(selection.article) ??
    t("detailsListFirstEditionYearUnknownText");

  return picker ? (
    <UIManifestationLine
      kind="switchable"
      year={year}
      switchText={t(getSwitchManifestationTextKey(picker.mode))}
      onSwitch={() => open(manifestationPickerModalId)}
    />
  ) : (
    <UIManifestationLine kind="fixed" year={year} />
  );
};
