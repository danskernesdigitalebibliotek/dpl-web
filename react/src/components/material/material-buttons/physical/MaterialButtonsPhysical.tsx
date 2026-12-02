import React, { FC } from "react";
import { getMaterialType } from "../../../../core/utils/helpers/manifestation-material-type";
import { PreparedMaterialAction } from "../../../../core/utils/helpers/physical-reservation";
import { useText } from "../../../../core/utils/text";
import { WorkId } from "../../../../core/utils/types/ids";
import {
  isPatronBlocked,
  PatronSession
} from "../../../../core/utils/usePatronSession";
import MaterialButtonDisabled from "../generic/MaterialButtonDisabled";
import MaterialButtonLoading from "../generic/MaterialButtonLoading";
import MaterialButtonUserBlocked from "../generic/MaterialButtonUserBlocked";
import { MaterialButtonsPlacement, placementSettings } from "../placement";
import MaterialButtonReservePhysical from "./MaterialButtonReservePhysical";
import MaterialButtonsFindOnShelf from "./MaterialButtonsFindOnShelf";

export type MaterialButtonsPhysicalProps = {
  action: Extract<PreparedMaterialAction, { kind: "reserve-physical" }>;
  placement: MaterialButtonsPlacement;
  session: PatronSession;
  workId: WorkId;
  dataCy: string;
};

/** The buttons of a physical material: reserve it, and find it on the shelf. */
const MaterialButtonsPhysical: FC<MaterialButtonsPhysicalProps> = ({
  action: { reservation, manifestations, faustIds },
  placement,
  session,
  workId,
  dataCy
}) => {
  const t = useText();
  const { size, showsFindOnShelf } = placementSettings[placement];
  const physicalDataCy = `${dataCy}-physical`;

  if (reservation.kind === "loading" || session.status === "loading") {
    return <MaterialButtonLoading classNames="reserve-button" />;
  }

  // Anonymous users get the reservation button too. There is no way to see if
  // they are blocked, so the button redirects them to the login page instead.
  const reserveButton = (
    <MaterialButtonReservePhysical
      manifestations={manifestations}
      faustIds={faustIds}
      materialType={getMaterialType(manifestations)}
      isFromAnotherLibrary={reservation.kind === "interlibrary"}
      placement={placement}
      workId={workId}
      dataCy={
        reservation.kind === "interlibrary"
          ? "material-button-reservable-on-another-library"
          : physicalDataCy
      }
    />
  );
  const blockedButton = (
    <MaterialButtonUserBlocked size={size} dataCy={physicalDataCy} />
  );

  if (reservation.kind === "interlibrary") {
    return isPatronBlocked(session) ? blockedButton : reserveButton;
  }

  const getLocalReserveButton = () => {
    if (reservation.reservableManifestations.length < 1) {
      return (
        <MaterialButtonDisabled
          size={size}
          label={t("cantReserveText")}
          classNames="reserve-button"
        />
      );
    }

    return isPatronBlocked(session) ? blockedButton : reserveButton;
  };

  return (
    <>
      {getLocalReserveButton()}
      {showsFindOnShelf && (
        <MaterialButtonsFindOnShelf
          size={size}
          faustIds={faustIds}
          dataCy={`${dataCy}-find-on-shelf`}
          workId={workId}
        />
      )}
    </>
  );
};

export default MaterialButtonsPhysical;
