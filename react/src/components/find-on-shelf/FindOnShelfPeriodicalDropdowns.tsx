import * as React from "react";
import { FC } from "react";
import Dropdown from "../Dropdown/Dropdown";
import { HoldingsLogisticsV1 } from "../../core/fbs/model";
import {
  getIssuePicker,
  groupIssuesByYear,
  PeriodicalEdition
} from "../material/periodical/helper";
import { useText } from "../../core/utils/text";

export interface FindOnShelfPeriodicalDropdownProps {
  /** The holdings of the record the issues belong to. */
  issueHoldings: HoldingsLogisticsV1[];
  setSelectedPeriodical: (selectedPeriodical: PeriodicalEdition) => void;
  selectedPeriodical: PeriodicalEdition;
}

const FindOnShelfPeriodicalDropdown: FC<FindOnShelfPeriodicalDropdownProps> = ({
  issueHoldings,
  setSelectedPeriodical,
  selectedPeriodical
}) => {
  const t = useText();
  const {
    years,
    selectedYear,
    volumesOfSelectedYear,
    selectYear,
    selectVolume
  } = getIssuePicker({
    issuesByYear: groupIssuesByYear(issueHoldings),
    selectedIssue: selectedPeriodical,
    onSelectIssue: setSelectedPeriodical
  });

  return (
    <div className="modal-find-on-shelf__periodical-dropdowns">
      <Dropdown
        classNames="dropdown--grey-borders"
        options={years.map((year) => ({ label: year, value: year }))}
        arrowIcon="chevron"
        value={selectedYear}
        handleOnChange={(event) => selectYear(event.target.value)}
        ariaLabel={t("findOnShelfModalPeriodicalYearDropdownText")}
      />
      <Dropdown
        classNames="dropdown--grey-borders"
        options={volumesOfSelectedYear.map((volumeNumber) => ({
          label: volumeNumber,
          value: volumeNumber
        }))}
        arrowIcon="chevron"
        value={selectedPeriodical.volumeNumber}
        handleOnChange={(event) => selectVolume(event.target.value)}
        ariaLabel={t("findOnShelfModalPeriodicalEditionDropdownText")}
      />
    </div>
  );
};

export default FindOnShelfPeriodicalDropdown;
