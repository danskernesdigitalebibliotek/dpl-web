import * as React from "react";
import { FC } from "react";
import Dropdown from "../Dropdown/Dropdown";
import { HoldingsForBibliographicalRecordLogisticsV1 } from "../../core/fbs/model";
import {
  getIssuePicker,
  groupIssuesByYear,
  PeriodicalEdition
} from "../material/periodical/helper";
import { useText } from "../../core/utils/text";

export interface FindOnShelfPeriodicalDropdownProps {
  manifestationsHoldings: HoldingsForBibliographicalRecordLogisticsV1[];
  setSelectedPeriodical: (selectedPeriodical: PeriodicalEdition) => void;
  selectedPeriodical: PeriodicalEdition;
}

const FindOnShelfPeriodicalDropdown: FC<FindOnShelfPeriodicalDropdownProps> = ({
  manifestationsHoldings,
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
    issuesByYear: groupIssuesByYear(manifestationsHoldings[0].holdings),
    selectedIssue: selectedPeriodical,
    onSelectIssue: setSelectedPeriodical
  });

  // The dropdowns keep their own value, so they are keyed on the selected
  // issue to follow it when it is picked somewhere else.
  return (
    <div className="modal-find-on-shelf__periodical-dropdowns">
      <Dropdown
        key={selectedYear}
        classNames="dropdown--grey-borders"
        options={years.map((year) => ({ label: year, value: year }))}
        arrowIcon="chevron"
        defaultValue={selectedYear}
        handleOnChange={(event) => selectYear(event.target.value)}
        ariaLabel={t("findOnShelfModalPeriodicalYearDropdownText")}
      />
      <Dropdown
        key={`${selectedYear}-${selectedPeriodical.volumeNumber}`}
        classNames="dropdown--grey-borders"
        options={volumesOfSelectedYear.map((volumeNumber) => ({
          label: volumeNumber,
          value: volumeNumber
        }))}
        arrowIcon="chevron"
        defaultValue={selectedPeriodical.volumeNumber}
        handleOnChange={(event) => selectVolume(event.target.value)}
        ariaLabel={t("findOnShelfModalPeriodicalEditionDropdownText")}
      />
    </div>
  );
};

export default FindOnShelfPeriodicalDropdown;
