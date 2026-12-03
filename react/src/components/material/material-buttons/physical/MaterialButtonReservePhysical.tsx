import React, { FC } from "react";
import { statistics } from "../../../../core/statistics/statistics";
import { useEventStatistics } from "../../../../core/statistics/useStatistics";
import { getMaterialType } from "../../../../core/utils/helpers/manifestation-material-type";
import { MaterialActionOf } from "../../../../core/utils/helpers/material-action";
import { getModalIdOfAction } from "../../../../core/utils/helpers/modal-ids";
import { useModalButtonHandler } from "../../../../core/utils/modal";
import { useText } from "../../../../core/utils/text";
import { WorkId } from "../../../../core/utils/types/ids";
import { useUrls } from "../../../../core/utils/url";
import { Button } from "../../../Buttons/Button";
import { MaterialButtonsPlacement, placementSettings } from "../placement";

export type MaterialButtonReservePhysicalProps = {
  action: MaterialActionOf<"reserve-physical">;
  /** Whether the library's own holdings or another library delivers. */
  from: "local" | "interlibrary";
  placement: MaterialButtonsPlacement;
  workId: WorkId;
  dataCy: string;
};

/** Opens the reservation modal for one or more physical manifestations. */
const MaterialButtonReservePhysical: FC<MaterialButtonReservePhysicalProps> = ({
  action,
  from,
  placement,
  workId,
  dataCy
}) => {
  const { track } = useEventStatistics();
  const t = useText();
  const u = useUrls();
  const authUrl = u("authUrl");
  const { openGuarded } = useModalButtonHandler();
  const { size, isForOneEdition, replacesOpenModals, reserveLabel } =
    placementSettings[placement];
  const isFromAnotherLibrary = from === "interlibrary";
  const materialType = getMaterialType(action.manifestations);

  const getLabel = () => {
    switch (reserveLabel) {
      case "reserve-material-type":
        return t("reserveWithMaterialTypeText", {
          placeholders: { "@materialType": materialType }
        });
      // An edition from another library is ordered, not chosen.
      case "choose":
        return isFromAnotherLibrary
          ? t("reserveText")
          : t("editionSwitchButtonChooseText");
      case "reserve":
        return t("reserveText");
    }
  };

  const trackClick = () => {
    if (isFromAnotherLibrary) {
      track("click", {
        id: statistics.orderFromAnotherLibrary.id,
        name: statistics.orderFromAnotherLibrary.name,
        trackedData: `${workId} ${materialType}`
      });
      return;
    }

    if (isForOneEdition) {
      track("click", {
        id: statistics.reserveSpecificManifestation.id,
        name: statistics.reserveSpecificManifestation.name,
        trackedData: action.manifestations[0].pid
      });
    }
  };

  const onClick = () => {
    trackClick();
    openGuarded({
      authUrl,
      modalId: getModalIdOfAction(action),
      options: { replaceOpenModals: replacesOpenModals }
    });
  };

  return (
    <Button
      classNames={isFromAnotherLibrary ? undefined : "reserve-button"}
      dataCy={
        isFromAnotherLibrary
          ? "material-button-reservable-on-another-library"
          : dataCy
      }
      label={getLabel()}
      buttonType="none"
      variant="filled"
      disabled={false}
      collapsible={false}
      size={size}
      onClick={onClick}
    />
  );
};

export default MaterialButtonReservePhysical;
