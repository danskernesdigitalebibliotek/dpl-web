import React from "react";
import { useText } from "../../../core/utils/text";
import { getIssuePicker, GroupList, PeriodicalEdition } from "./helper";

export type MaterialPeriodicalSelectProps = {
  issuesByYear: GroupList;
  selectedIssue: PeriodicalEdition;
  onSelectIssue: (issue: PeriodicalEdition) => void;
  isReleasedYearly: boolean;
};

/** Lets a patron pick which issue of a periodical to reserve. */
const MaterialPeriodicalSelect: React.FC<MaterialPeriodicalSelectProps> = ({
  issuesByYear,
  selectedIssue,
  onSelectIssue,
  isReleasedYearly
}) => {
  const t = useText();
  const {
    years,
    selectedYear,
    volumesOfSelectedYear,
    selectYear,
    selectVolume
  } = getIssuePicker({ issuesByYear, selectedIssue, onSelectIssue });

  return (
    <div className="text-small-caption material-periodical">
      <div className="material-periodical-select">
        <label htmlFor="year">{t("periodicalSelectYearText")}</label>
        <div className="material-periodical-select__border-container">
          <select
            id="year"
            value={selectedYear}
            onChange={(event) => selectYear(event.target.value)}
          >
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!isReleasedYearly && (
        <div className="material-periodical-select">
          <label htmlFor="editions">{t("periodicalSelectEditionText")}</label>
          <div className="material-periodical-select__border-container">
            <select
              id="editions"
              value={selectedIssue.volumeNumber}
              onChange={(event) => selectVolume(event.target.value)}
            >
              {volumesOfSelectedYear.map((volumeNumber) => (
                <option key={volumeNumber} value={volumeNumber}>
                  {volumeNumber}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  );
};

export default MaterialPeriodicalSelect;
