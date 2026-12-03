import { useCallback, useMemo, useState } from "react";
import {
  getDefaultIssue,
  groupIssuesByYear,
  PeriodicalEdition
} from "../../components/material/periodical/helper";
import {
  getIssueRecordId,
  MaterialAction
} from "../../core/utils/helpers/material-action";
import { FaustId } from "../../core/utils/types/ids";
import { useGetHoldings } from "../../core/utils/useGetHoldings";

type PickedIssue = { recordId: FaustId; issue: PeriodicalEdition };

/**
 * The issue of a periodical that is reserved and found on the shelf. The
 * issues are those of the record the header's action is reserved by; until
 * the patron picks one, the latest is selected. An issue belongs to one
 * record, so it only applies to the actions that are reserved by that record.
 */
export const useSelectedIssue = (headerAction: MaterialAction) => {
  const [pickedIssue, setPickedIssue] = useState<PickedIssue | null>(null);
  const headerRecordId = getIssueRecordId(headerAction);
  const { data: holdings } = useGetHoldings({
    faustIds: headerRecordId ? [headerRecordId] : [],
    blacklist: "pickup",
    options: { query: { enabled: headerRecordId !== null } }
  });
  const issueHoldings = headerRecordId ? holdings?.[0]?.holdings : undefined;
  const isReleasedYearly =
    headerAction.kind === "reserve-physical" &&
    headerAction.issues === "yearly";
  // Memoised so the selected issue is the same object from render to render.
  const { issuesByYear, defaultIssue } = useMemo(() => {
    const groupedIssues = issueHoldings
      ? groupIssuesByYear(issueHoldings)
      : null;

    return {
      issuesByYear: groupedIssues,
      defaultIssue: groupedIssues
        ? getDefaultIssue(groupedIssues, isReleasedYearly)
        : null
    };
  }, [issueHoldings, isReleasedYearly]);

  const getIssueOf = (action: MaterialAction) => {
    const recordId = getIssueRecordId(action);

    if (!recordId) {
      return null;
    }

    if (pickedIssue?.recordId === recordId) {
      return pickedIssue.issue;
    }

    return recordId === headerRecordId ? defaultIssue : null;
  };

  const selectIssueOf = useCallback(
    (action: MaterialAction, issue: PeriodicalEdition) => {
      const recordId = getIssueRecordId(action);

      if (recordId) {
        setPickedIssue({ recordId, issue });
      }
    },
    []
  );

  return { issuesByYear, isReleasedYearly, getIssueOf, selectIssueOf };
};

export type IssueSelection = ReturnType<typeof useSelectedIssue>;
