import React, { useState } from "react";
import {
  getManifestationMaterialTypes,
  getManifestationTitle,
  getWorkTitle,
  MaterialTypeSelection
} from "../../../apps/material/helper";
import {
  ManifestationCoverFragment,
  useGetCoversByPidsQuery
} from "../../../core/dbc-gateway/generated/graphql";
import { getManifestationPublicationYear } from "../../../core/utils/helpers/general";
import Modal, { useModalButtonHandler } from "../../../core/utils/modal";
import { useText } from "../../../core/utils/text";
import { Work } from "../../../core/utils/types/entities";
import { filterNonNullManifestations } from "../../cover/helper";
import { getAccessHelpText } from "../article-helpers";
import {
  getChoiceAccessKey,
  getChoiceLabel,
  getItemChoices,
  getManifestationDetails,
  getManifestationPickerTitleKey,
  isSameChoice,
  ManifestationChoice,
  ManifestationPicker,
  ManifestationPickerItem,
  manifestationPickerModalId
} from "./manifestation-picker-helpers";
import {
  UIManifestationPicker,
  UIManifestationPickerAccessChoice,
  UIManifestationPickerCard,
  UIManifestationPickerOption
} from "./UIManifestationPicker";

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
  const selectedChoice =
    selection.kind === "by-manifestation-id"
      ? {
          manifestation: selection.selectedManifestation,
          access: selection.selectedAccess
        }
      : null;

  return (
    <Modal
      modalId={manifestationPickerModalId}
      classNames="modal-manifestation-picker modal--no-padding"
      closeButtonPosition="corner"
      screenReaderModalDescriptionText={t("manifestationPickerDescriptionText")}
      closeModalAriaLabelText={t("manifestationPickerCloseText")}
      dataCy="manifestation-picker"
    >
      <ManifestationPickerContent
        picker={picker}
        work={work}
        selectedChoice={selectedChoice}
        onConfirm={onConfirm}
      />
    </Modal>
  );
};

type ManifestationPickerContentProps = {
  picker: ManifestationPicker;
  work: Work;
  selectedChoice: ManifestationChoice | null;
  onConfirm: (choice: ManifestationChoice) => void;
};

/**
 * The open picker. Modal only renders it while open, so the patron's pending
 * choice starts over from the page's selection each time, and the covers are
 * only fetched once the patron opens the picker.
 */
const ManifestationPickerContent = ({
  picker,
  work,
  selectedChoice,
  onConfirm
}: ManifestationPickerContentProps) => {
  const t = useText();
  const { close } = useModalButtonHandler();
  const [pendingChoice, setPendingChoice] = useState(selectedChoice);

  const covers = useManifestationPickerCovers(picker);

  const closePicker = () => close(manifestationPickerModalId);
  const confirm = () => {
    if (pendingChoice) {
      onConfirm(pendingChoice);
    }
    closePicker();
  };

  return (
    <UIManifestationPicker
      title={t(getManifestationPickerTitleKey(picker.mode))}
      subtitle={t("manifestationPickerSubtitleText", {
        count: picker.items.length,
        placeholders: { "@title": getWorkTitle(work) }
      })}
      showsNewestFirst={picker.mode !== "choose-access"}
      cards={picker.items.map((item) => (
        <UIManifestationPickerCard
          key={item.manifestation.pid}
          card={{
            title: getManifestationTitle(item.manifestation),
            year:
              getManifestationPublicationYear(item.manifestation) ?? undefined,
            materialType: getManifestationMaterialTypes(item.manifestation),
            coverSrc: findCoverSrc(covers, item.manifestation.pid),
            isSelected:
              pendingChoice?.manifestation.pid === item.manifestation.pid,
            details: getManifestationDetails(item.manifestation, work, t)
          }}
          access={
            <ManifestationAccess
              item={item}
              pendingChoice={pendingChoice}
              onChoose={setPendingChoice}
            />
          }
        />
      ))}
      onConfirm={confirm}
      onCancel={closePicker}
    />
  );
};

type ManifestationAccessProps = {
  item: ManifestationPickerItem;
  pendingChoice: ManifestationChoice | null;
  onChoose: (choice: ManifestationChoice) => void;
};

/**
 * One access reads as text, several get radio buttons under a heading.
 */
const ManifestationAccess = ({
  item,
  pendingChoice,
  onChoose
}: ManifestationAccessProps) => {
  const t = useText();
  const choices = getItemChoices(item);
  const isChoice = choices.length > 1;
  const radios = choices.map((choice) => (
    <UIManifestationPickerOption
      key={getChoiceAccessKey(choice)}
      option={{
        label: getChoiceLabel(choice, item.accesses, t),
        helpText: choice.access ? getAccessHelpText(choice.access, t) : null,
        isChecked: pendingChoice !== null && isSameChoice(choice, pendingChoice)
      }}
      isInputVisible={isChoice}
      onChoose={() => onChoose(choice)}
    />
  ));

  return isChoice ? (
    <UIManifestationPickerAccessChoice>
      {radios}
    </UIManifestationPickerAccessChoice>
  ) : (
    radios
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

type CoverData = Pick<ManifestationCoverFragment, "pid" | "cover">;

const findCoverSrc = (covers: CoverData[], pid: string) =>
  covers.find((cover) => cover.pid === pid)?.cover?.small?.url ?? undefined;
