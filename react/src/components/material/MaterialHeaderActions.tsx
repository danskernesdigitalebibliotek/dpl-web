import React, { FC } from "react";
import { convertPostIdToFaustId } from "../../core/utils/helpers/general";
import { MaterialActionOf } from "../../core/utils/helpers/material-action";
import { PatronSession } from "../../core/utils/helpers/patron-session";
import { PreparedMaterialAction } from "../../core/utils/helpers/prepared-material-action";
import { WorkId } from "../../core/utils/types/ids";
import { Residency } from "../../core/utils/usePatronSession";
import MaterialAvailabilityText from "./MaterialAvailabilityText/MaterialAvailabilityText";
import MaterialButtons from "./material-buttons/MaterialButtons";
import MaterialUnavailableNotice from "./MaterialUnavailableNotice/MaterialUnavailableNotice";
import { PeriodicalEdition } from "./periodical/helper";
import MaterialPeriodical from "./periodical/MaterialPeriodical";

type MaterialHeaderActionsProps = {
  action: PreparedMaterialAction;
  selectedIssue: PeriodicalEdition | null;
  onSelectIssue: (
    action: MaterialActionOf<"reserve-physical">,
    issue: PeriodicalEdition
  ) => void;
  session: PatronSession;
  residency: Residency;
  workId: WorkId;
  materialTitleId: string;
};

/** What a patron can do with the selected material type, in the header. */
const MaterialHeaderActions: FC<MaterialHeaderActionsProps> = ({
  action,
  selectedIssue,
  onSelectIssue,
  session,
  residency,
  workId,
  materialTitleId
}) => {
  const issueRecordId =
    action.kind === "reserve-physical" && action.issues !== "none"
      ? convertPostIdToFaustId(action.manifestations[0].pid)
      : null;

  return (
    <>
      {action.kind === "reserve-physical" && issueRecordId && (
        <MaterialPeriodical
          key={issueRecordId}
          faustId={issueRecordId}
          selectedPeriodical={selectedIssue}
          selectPeriodicalHandler={(issue) => onSelectIssue(action, issue)}
          isYearbook={action.issues === "yearly"}
        />
      )}
      <div className="material-header__button">
        {action.kind === "unavailable" ? (
          <MaterialUnavailableNotice />
        ) : (
          <MaterialButtons
            action={action}
            placement="header"
            session={session}
            residency={residency}
            workId={workId}
            dataCy="material-header-buttons"
            materialTitleId={materialTitleId}
          />
        )}
      </div>
      <MaterialAvailabilityText action={action} />
    </>
  );
};

export default MaterialHeaderActions;
