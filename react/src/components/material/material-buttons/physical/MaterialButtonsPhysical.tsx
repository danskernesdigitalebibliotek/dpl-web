import React, { FC } from "react";
import { getFindOnShelfModalId } from "../../../../core/utils/helpers/modal-ids";
import { PatronSession } from "../../../../core/utils/helpers/patron-session";
import {
  PhysicalButtonsState,
  resolvePhysicalButtonsState
} from "../../../../core/utils/helpers/physical-reservation";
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
  const { size, showsFindOnShelf } = placementSettings[placement];
  const state = resolvePhysicalButtonsState({
    reservation: action.reservation,
    session
  });

  if (state.kind === "loading") {
    return <MaterialButtonLoading classNames="reserve-button" />;
  }

  return (
    <>
      <ReserveButton
        reserve={state.reserve}
        action={action}
        placement={placement}
        workId={workId}
        dataCy={`${dataCy}-physical`}
      />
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

type ReserveButtonProps = Omit<MaterialButtonsPhysicalProps, "session"> & {
  reserve: Extract<PhysicalButtonsState, { kind: "ready" }>["reserve"];
};

/** Reserves the material, or says why it cannot be reserved. */
const ReserveButton: FC<ReserveButtonProps> = ({
  reserve,
  action,
  placement,
  workId,
  dataCy
}) => {
  const t = useText();
  const { size } = placementSettings[placement];

  switch (reserve) {
    case "blocked":
      return <MaterialButtonUserBlocked size={size} dataCy={dataCy} />;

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
          from={reserve}
          placement={placement}
          workId={workId}
          dataCy={dataCy}
        />
      );
  }
};

export default MaterialButtonsPhysical;
