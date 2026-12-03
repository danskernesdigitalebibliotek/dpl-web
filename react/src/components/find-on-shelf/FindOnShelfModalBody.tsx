import * as React from "react";
import { FC } from "react";
import { useGetHoldings } from "../../core/utils/useGetHoldings";
import {
  groupHoldingsByBranch,
  isAnyManifestationAvailableOnBranch,
  totalBranchesHaveMaterial,
  withoutUnavailableHoldings
} from "./helper";
import {
  creatorsToString,
  flattenCreators
} from "../../core/utils/helpers/general";
import { isRecordOf } from "../../core/utils/helpers/physical-reservation";
import { useText } from "../../core/utils/text";
import { Manifestation, Work } from "../../core/utils/types/entities";
import { FaustId } from "../../core/utils/types/ids";
import Disclosure from "../Disclosures/disclosure";
import FindOnShelfManifestationList from "./FindOnShelfManifestationList";
import FindOnShelfPeriodicalDropdowns from "./FindOnShelfPeriodicalDropdowns";
import { PeriodicalEdition } from "../material/periodical/helper";
import { useConfig } from "../../core/utils/config";
import DisclosureSummary from "../Disclosures/DisclosureSummary";
import { isConfigValueOne } from "../reservation/helper";

export interface FindOnShelfModalBodyProps {
  manifestations: Manifestation[];
  faustIds: FaustId[];
  /** The record whose issues are picked between. Null without issues. */
  issueRecordId: FaustId | null;
  workTitle: string;
  authors: Work["creators"];
  selectedPeriodical: PeriodicalEdition | null;
  setSelectedPeriodical: (selectedPeriodical: PeriodicalEdition) => void;
}

const FindOnShelfModalBody: FC<FindOnShelfModalBodyProps> = ({
  manifestations,
  faustIds,
  issueRecordId,
  workTitle,
  authors,
  selectedPeriodical,
  setSelectedPeriodical
}) => {
  const config = useConfig();
  const t = useText();
  const findOnShelfDisclosuresIsOpen = isConfigValueOne(
    config("findOnShelfDisclosuresDefaultOpenConfig")
  );
  const findOnShelfHideUnavailableHoldings = isConfigValueOne(
    config("findOnShelfHideUnavailableHoldingsConfig")
  );
  const blacklistedBranchIds = config("blacklistedAvailabilityBranchesConfig", {
    transformer: "stringToArray"
  });
  const { data } = useGetHoldings({
    faustIds,
    blacklist: "availability"
  });

  if (!data || data.length < 1) {
    return null;
  }

  const author = creatorsToString(flattenCreators(authors), t);
  const issueRecord = issueRecordId
    ? data.find(isRecordOf([issueRecordId]))
    : undefined;
  const allBranches = groupHoldingsByBranch({
    holdingsRecords: data,
    manifestations,
    selectedPeriodical,
    blacklistedBranchIds
  });
  const branchesToShow = findOnShelfHideUnavailableHoldings
    ? withoutUnavailableHoldings(allBranches)
    : allBranches;

  return (
    <>
      <h2 className="text-header-h2 modal-find-on-shelf__headline">
        {workTitle}
        {author && ` / ${author}`}
      </h2>
      {selectedPeriodical && issueRecord && (
        <FindOnShelfPeriodicalDropdowns
          issueHoldings={issueRecord.holdings}
          setSelectedPeriodical={setSelectedPeriodical}
          selectedPeriodical={selectedPeriodical}
        />
      )}
      <div className="text-small-caption modal-find-on-shelf__caption">
        {`${totalBranchesHaveMaterial(branchesToShow)} ${t(
          "librariesHaveTheMaterialText"
        )}`}
      </div>
      {branchesToShow.map((branchHoldings) => (
        <Disclosure
          key={branchHoldings[0].holding.branch.branchId}
          open={findOnShelfDisclosuresIsOpen || allBranches.length === 1}
          dataCy="find-on-shelf-modal-body-disclosure"
          summary={
            <DisclosureSummary
              title={branchHoldings[0].holding.branch.title}
              isAvailable={isAnyManifestationAvailableOnBranch(branchHoldings)}
            />
          }
        >
          <FindOnShelfManifestationList
            libraryBranchHoldings={branchHoldings}
          />
        </Disclosure>
      ))}
    </>
  );
};

export default FindOnShelfModalBody;
