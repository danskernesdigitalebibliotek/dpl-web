import React, { FC } from "react";
import { getFindOnShelfModalId } from "../../../../core/utils/helpers/modal-ids";
import { PatronSession } from "../../../../core/utils/helpers/patron-session";
import { resolvePhysicalButtonsState } from "../../../../core/utils/helpers/physical-reservation";
import { AvailablePreparedMaterialAction } from "../../../../core/utils/helpers/prepared-material-action";
import { useText } from "../../../../core/utils/text";
import { WorkId } from "../../../../core/utils/types/ids";
import MaterialButtonDisabled from "../generic/MaterialButtonDisabled";
import MaterialButtonLoading from "../generic/MaterialButtonLoading";
import MaterialButtonUserBlocked from "../generic/MaterialButtonUserBlocked";
import { MaterialButtonsPlacement, placementSettings } from "../placement";
import MaterialButtonReservePhysical from "./MaterialButtonReservePhysical";
import MaterialButtonsFindOnShelf from "./MaterialButtonsFindOnShelf";

export type MaterialButtonsPhysicalProps = {
  action: Extract<
    AvailablePreparedMaterialAction,
    { kind: "reserve-physical" }
  >;
  placement: MaterialButtonsPlacement;
  session: PatronSession;
  workId: WorkId;
  dataCy: string;
};

/** The buttons of a physical material: reserve it, and find it on the shelf. */
const MaterialButtonsPhysical: FC<MaterialButtonsPhysicalProps> = ({
  action,
  placement,
  session,
  workId,
  dataCy
}) => {
  const t = useText();
  const { size, showsFindOnShelf } = placementSettings[placement];
  const physicalDataCy = `${dataCy}-physical`;
  const state = resolvePhysicalButtonsState({
    reservation: action.reservation,
    session
  });

  if (state.kind === "loading") {
    return <MaterialButtonLoading classNames="reserve-button" />;
  }

  const renderReserveButton = () => {
    switch (state.reserve) {
      case "blocked":
        return (
          <MaterialButtonUserBlocked size={size} dataCy={physicalDataCy} />
        );

      case "cannot-reserve":
        return (
          <MaterialButtonDisabled
            size={size}
            label={t("cantReserveText")}
            classNames="reserve-button"
          />
        );

      case "local":
      case "interlibrary":
        return (
          <MaterialButtonReservePhysical
            action={action}
            from={state.reserve}
            placement={placement}
            workId={workId}
            dataCy={physicalDataCy}
          />
        );
    }
  };

  return (
    <>
      {renderReserveButton()}
      {state.canBeFoundOnShelf && showsFindOnShelf && (
        <MaterialButtonsFindOnShelf
          size={size}
          modalId={getFindOnShelfModalId(action)}
          dataCy={`${dataCy}-find-on-shelf`}
          workId={workId}
        />
      )}
    </>
  );
};

export default MaterialButtonsPhysical;
