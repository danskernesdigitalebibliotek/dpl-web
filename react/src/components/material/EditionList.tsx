import React, { FC } from "react";
import { AvailabilityV3 } from "../../core/fbs/model";
import {
  Loadable,
  mapLoaded,
  toLoadable
} from "../../core/utils/helpers/loadable";
import { Edition } from "../../core/utils/helpers/material-action";
import {
  PatronSession,
  Residency
} from "../../core/utils/helpers/patron-session";
import { isRecordOfManifestation } from "../../core/utils/helpers/physical-reservation";
import { prepareMaterialAction } from "../../core/utils/helpers/prepared-material-action";
import { Manifestation } from "../../core/utils/types/entities";
import { Pid, WorkId } from "../../core/utils/types/ids";
import { useGetHoldings } from "../../core/utils/useGetHoldings";
import { MaterialButtonsPlacement } from "./material-buttons/placement";
import MaterialMainfestationItem from "./MaterialMainfestationItem";

type EditionListProps = {
  editions: Edition[];
  placement: Exclude<MaterialButtonsPlacement, "header">;
  physicalAvailability: Loadable<AvailabilityV3[]>;
  session: PatronSession;
  residency: Residency;
  workId: WorkId;
  /** The edition a link pointed at, which is shown with its details open. */
  linkedPid?: Pid | null;
};

/**
 * The editions of a work, each with its own buttons. The holdings of every
 * physical edition are asked for in one request.
 */
const EditionList: FC<EditionListProps> = ({
  editions,
  placement,
  physicalAvailability,
  session,
  residency,
  workId,
  linkedPid = null
}) => {
  const physicalFaustIds = editions.flatMap(({ action }) =>
    action.kind === "reserve-physical" ? action.faustIds : []
  );
  const holdings = toLoadable(
    useGetHoldings({
      faustIds: physicalFaustIds,
      blacklist: "availability",
      options: { query: { enabled: physicalFaustIds.length > 0 } }
    })
  );

  const getHoldingsOfEdition = (manifestation: Manifestation) =>
    mapLoaded(holdings, (records) =>
      records.filter(isRecordOfManifestation(manifestation))
    );

  return (
    <>
      {editions.map(({ manifestation, action }) => (
        <MaterialMainfestationItem
          key={manifestation.pid}
          manifestation={manifestation}
          action={prepareMaterialAction(action, {
            availability: physicalAvailability,
            holdings: getHoldingsOfEdition(manifestation)
          })}
          placement={placement}
          physicalAvailability={physicalAvailability}
          session={session}
          residency={residency}
          workId={workId}
          isInitiallyOpen={manifestation.pid === linkedPid}
        />
      ))}
    </>
  );
};

export default EditionList;
