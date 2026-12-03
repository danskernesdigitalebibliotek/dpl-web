import React, { FC } from "react";
import { useModalButtonHandler } from "../../../../core/utils/modal";
import { useText } from "../../../../core/utils/text";
import { ButtonSize } from "../../../../core/utils/types/button";
import { WorkId } from "../../../../core/utils/types/ids";
import MaterialSecondaryButton from "../generic/MaterialSecondaryButton";
import { useEventStatistics } from "../../../../core/statistics/useStatistics";
import { statistics } from "../../../../core/statistics/statistics";

export interface MaterialButtonsFindOnShelfProps {
  size: ButtonSize;
  modalId: string;
  dataCy: string;
  workId: WorkId;
}

const MaterialButtonsFindOnShelf: FC<MaterialButtonsFindOnShelfProps> = ({
  size,
  modalId,
  dataCy,
  workId
}) => {
  const { track } = useEventStatistics();

  const t = useText();
  const { open } = useModalButtonHandler();

  const onClick = () => {
    track("click", {
      id: statistics.findOnShelf.id,
      name: statistics.findOnShelf.name,
      trackedData: workId
    });
    open(modalId);
  };

  return (
    <MaterialSecondaryButton
      label={t("findOnBookshelfText")}
      size={size}
      onClick={onClick}
      dataCy={dataCy}
      ariaDescribedBy={t("findOnShelfExpandButtonExplanationText")}
    />
  );
};

export default MaterialButtonsFindOnShelf;
