import React, { FC } from "react";
import {
  PatronSession,
  Residency
} from "../../core/utils/helpers/patron-session";
import { PreparedMaterialAction } from "../../core/utils/helpers/prepared-material-action";
import { WorkId } from "../../core/utils/types/ids";
import MaterialAvailabilityText from "./MaterialAvailabilityText/MaterialAvailabilityText";
import MaterialButtons from "./material-buttons/MaterialButtons";
import MaterialUnavailableNotice from "./MaterialUnavailableNotice/MaterialUnavailableNotice";
import { GroupList, PeriodicalEdition } from "./periodical/helper";
import MaterialPeriodicalSelect from "./periodical/MaterialPeriodicalSelect";

/** What picking an issue of a periodical needs. */
export type IssuePicker = {
  issuesByYear: GroupList;
  selectedIssue: PeriodicalEdition;
  isReleasedYearly: boolean;
  onSelectIssue: (issue: PeriodicalEdition) => void;
};

type MaterialHeaderActionsProps = {
  action: PreparedMaterialAction;
  /** Null for a material that is not reserved by issue. */
  issuePicker: IssuePicker | null;
  session: PatronSession;
  residency: Residency;
  workId: WorkId;
  materialTitleId: string;
};

/** What a patron can do with the selected material type, in the header. */
const MaterialHeaderActions: FC<MaterialHeaderActionsProps> = ({
  action,
  issuePicker,
  session,
  residency,
  workId,
  materialTitleId
}) => (
  <>
    {issuePicker && (
      <MaterialPeriodicalSelect
        issuesByYear={issuePicker.issuesByYear}
        selectedIssue={issuePicker.selectedIssue}
        onSelectIssue={issuePicker.onSelectIssue}
        isReleasedYearly={issuePicker.isReleasedYearly}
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

export default MaterialHeaderActions;
