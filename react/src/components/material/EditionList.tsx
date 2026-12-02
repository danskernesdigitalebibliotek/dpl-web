import React, { FC } from "react";
import { AvailabilityV3 } from "../../core/fbs/model";
import { useConfig } from "../../core/utils/config";
import { convertPostIdToFaustId } from "../../core/utils/helpers/general";
import { MaterialAction } from "../../core/utils/helpers/material-action";
import {
  Loadable,
  prepareMaterialAction
} from "../../core/utils/helpers/physical-reservation";
import { Manifestation } from "../../core/utils/types/entities";
import { Pid, WorkId } from "../../core/utils/types/ids";
import { useGetHoldings } from "../../core/utils/useGetHoldings";
import { PatronSession, Residency } from "../../core/utils/usePatronSession";
import { MaterialButtonsPlacement } from "./material-buttons/placement";
import MaterialMainfestationItem from "./MaterialMainfestationItem";

export type Edition = { manifestation: Manifestation; action: MaterialAction };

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
  const config = useConfig();
  const physicalFaustIds = editions.flatMap(({ action }) =>
    action.kind === "reserve-physical" ? action.faustIds : []
  );
  const holdings = useGetHoldings({
    faustIds: physicalFaustIds,
    config,
    blacklist: "availability",
    options: { query: { enabled: physicalFaustIds.length > 0 } }
  });

  const getHoldingsOfEdition = ({ pid }: Manifestation) => {
    const faustId = convertPostIdToFaustId(pid);
    const holdingsOfEdition = holdings.data?.filter(
      (record) => record.recordId === faustId
    );

    return { data: holdingsOfEdition, isLoading: holdings.isLoading };
  };

  return (
    <>
      {editions.map(({ manifestation, action }) => (
        <MaterialMainfestationItem
          key={manifestation.pid}
          manifestation={manifestation}
          action={
            action.kind === "unavailable"
              ? action
              : prepareMaterialAction(action, {
                  availability: physicalAvailability,
                  holdings: getHoldingsOfEdition(manifestation)
                })
          }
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
