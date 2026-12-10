import React, { useState } from "react";
import {
  getWorkTitle,
  MaterialTypeSelection
} from "../../../apps/material/helper";
import { useGetCoversByPidsQuery } from "../../../core/dbc-gateway/generated/graphql";
import Modal, { useModalButtonHandler } from "../../../core/utils/modal";
import { useText } from "../../../core/utils/text";
import { Work } from "../../../core/utils/types/entities";
import { filterNonNullManifestations } from "../../cover/helper";
import {
  findManifestationChoice,
  getManifestationPickerCards,
  getManifestationPickerTitleKey,
  getSelectedOptionKey,
  ManifestationChoice,
  ManifestationPicker,
  manifestationPickerModalId
} from "./resolveManifestationPicker";
import { UIManifestationPicker } from "./UIManifestationPicker";

type ManifestationPickerModalProps = {
  picker: ManifestationPicker;
  work: Work;
  selection: MaterialTypeSelection;
  onConfirm: (choice: ManifestationChoice) => void;
};

/**
 * The modal in which the patron picks another manifestation or access.
 */
export const ManifestationPickerModal = ({
  picker,
  work,
  selection,
  onConfirm
}: ManifestationPickerModalProps) => {
  const t = useText();

  return (
    <Modal
      modalId={manifestationPickerModalId}
      classNames="modal-manifestation-picker modal--no-padding"
      // Keeps the close button in the dialog's corner rather than offset for
      // a full-size modal.
      isSlider
      screenReaderModalDescriptionText={t("manifestationPickerDescriptionText")}
      closeModalAriaLabelText={t("manifestationPickerCloseText")}
      dataCy="manifestation-picker"
    >
      <ManifestationPickerContent
        title={t(getManifestationPickerTitleKey(picker.mode))}
        subtitle={t("manifestationPickerSubtitleText", {
          count: picker.items.length,
          placeholders: { "@title": getWorkTitle(work) }
        })}
        picker={picker}
        work={work}
        selectedKey={getSelectedOptionKey(selection)}
        onConfirm={onConfirm}
      />
    </Modal>
  );
};

type ManifestationPickerContentProps = {
  title: string;
  subtitle: string;
  picker: ManifestationPicker;
  work: Work;
  selectedKey: string | null;
  onConfirm: (choice: ManifestationChoice) => void;
};

/**
 * The open picker. Modal only renders it while open, so the patron's pending
 * choice starts over from the page's selection each time, and the covers are
 * only fetched once the patron opens the picker.
 */
const ManifestationPickerContent = ({
  title,
  subtitle,
  picker,
  work,
  selectedKey,
  onConfirm
}: ManifestationPickerContentProps) => {
  const t = useText();
  const { close } = useModalButtonHandler();
  const [pendingKey, setPendingKey] = useState(selectedKey);
  const covers = useManifestationPickerCovers(picker);

  const closePicker = () => close(manifestationPickerModalId);
  const confirm = () => {
    // The key is looked up among the picker's own options, never parsed, so
    // only a manifestation and access that FBI returned can be confirmed.
    const choice = findManifestationChoice(picker, pendingKey);
    if (choice) {
      onConfirm(choice);
    }
    closePicker();
  };

  return (
    <UIManifestationPicker
      title={title}
      subtitle={subtitle}
      cards={getManifestationPickerCards({
        picker,
        work,
        pendingKey,
        covers,
        t
      })}
      onChooseOption={setPendingKey}
      onConfirm={confirm}
      onCancel={closePicker}
    />
  );
};

/**
 * Every card's cover in one request, rather than one request per card.
 */
const useManifestationPickerCovers = (picker: ManifestationPicker) => {
  const pids = picker.items.map(({ manifestation }) => manifestation.pid);
  const { data } = useGetCoversByPidsQuery(
    { pids },
    { enabled: pids.length > 0 }
  );

  return filterNonNullManifestations(data?.manifestations);
};
