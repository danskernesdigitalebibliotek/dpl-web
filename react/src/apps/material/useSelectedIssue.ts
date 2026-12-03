import { useCallback, useState } from "react";
import { PeriodicalEdition } from "../../components/material/periodical/helper";
import { convertPostIdToFaustId } from "../../core/utils/helpers/general";
import {
  MaterialAction,
  MaterialActionOf
} from "../../core/utils/helpers/material-action";
import { FaustId } from "../../core/utils/types/ids";

type SelectedIssue = { faustId: FaustId; issue: PeriodicalEdition };

// The issues of a periodical are those of its first manifestation's record.
const getIssueRecordId = ({
  manifestations: [firstManifestation]
}: MaterialActionOf<"reserve-physical">) =>
  convertPostIdToFaustId(firstManifestation.pid);

/**
 * The issue of a periodical the patron has picked. An issue belongs to one
 * record, so it only applies to the reservations that cover that record.
 */
export const useSelectedIssue = () => {
  const [selectedIssue, setSelectedIssue] = useState<SelectedIssue | null>(
    null
  );

  const getIssueOf = (action: MaterialAction) => {
    if (action.kind !== "reserve-physical" || action.issues === "none") {
      return null;
    }

    return selectedIssue?.faustId === getIssueRecordId(action)
      ? selectedIssue.issue
      : null;
  };

  const selectIssueOf = useCallback(
    (action: MaterialActionOf<"reserve-physical">, issue: PeriodicalEdition) =>
      setSelectedIssue({ faustId: getIssueRecordId(action), issue }),
    []
  );

  return { getIssueOf, selectIssueOf };
};

export type IssueSelection = ReturnType<typeof useSelectedIssue>;
