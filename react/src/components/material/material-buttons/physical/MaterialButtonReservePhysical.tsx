import React, { FC } from "react";
import { first } from "lodash";
import { statistics } from "../../../../core/statistics/statistics";
import { useEventStatistics } from "../../../../core/statistics/useStatistics";
import { reservationModalId } from "../../../../core/utils/helpers/modal-ids";
import { useModalButtonHandler } from "../../../../core/utils/modal";
import { useText } from "../../../../core/utils/text";
import { Manifestation } from "../../../../core/utils/types/entities";
import { FaustId, WorkId } from "../../../../core/utils/types/ids";
import { useUrls } from "../../../../core/utils/url";
import { useModalIdsToCloseForReservation } from "../../../../core/utils/useModalIdsToCloseForReservation";
import { Button } from "../../../Buttons/Button";
import { MaterialButtonsPlacement, placementSettings } from "../placement";

export type MaterialButtonReservePhysicalProps = {
  manifestations: Manifestation[];
  faustIds: FaustId[];
  materialType: string;
  isFromAnotherLibrary: boolean;
  placement: MaterialButtonsPlacement;
  workId: WorkId;
  dataCy: string;
};

/** Opens the reservation modal for one or more physical manifestations. */
const MaterialButtonReservePhysical: FC<MaterialButtonReservePhysicalProps> = ({
  manifestations,
  faustIds,
  materialType,
  isFromAnotherLibrary,
  placement,
  workId,
  dataCy
}) => {
  const { track } = useEventStatistics();
  const t = useText();
  const u = useUrls();
  const authUrl = u("authUrl");
  const { openGuarded } = useModalButtonHandler();
  const openReservationModalIds = useModalIdsToCloseForReservation();
  const { size, isForOneEdition, replacesOpenReservationModals } =
    placementSettings[placement];

  const getLabel = () => {
    if (placement === "edition-picker" && !isFromAnotherLibrary) {
      return t("editionSwitchButtonChooseText");
    }

    if (size === "small") {
      return t("reserveText");
    }

    return t("reserveWithMaterialTypeText", {
      placeholders: { "@materialType": materialType }
    });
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

    const editionPid = first(manifestations)?.pid;
    if (isForOneEdition && editionPid) {
      track("click", {
        id: statistics.reserveSpecificManifestation.id,
        name: statistics.reserveSpecificManifestation.name,
        trackedData: editionPid
      });
    }
  };

  const onClick = () => {
    trackClick();
    openGuarded({
      authUrl,
      modalId: reservationModalId(faustIds),
      options: {
        modalsToClose:
          replacesOpenReservationModals && !isFromAnotherLibrary
            ? openReservationModalIds
            : undefined
      }
    });
  };

  return (
    <Button
      classNames={isFromAnotherLibrary ? undefined : "reserve-button"}
      dataCy={dataCy}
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
