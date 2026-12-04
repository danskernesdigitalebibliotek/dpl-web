import { describe, expect, it, vi } from "vitest";
import {
  getDefaultIssue,
  getIssuePicker,
  GroupList,
  PeriodicalEdition
} from "../../components/material/periodical/helper";

const issue = (
  volumeYear: string,
  volumeNumber: string
): PeriodicalEdition => ({
  displayText: `${volumeYear}, ${volumeNumber}`,
  itemNumber: `${volumeYear}-${volumeNumber}`,
  volume: "",
  volumeNumber,
  volumeYear
});

const issuesByYear: GroupList = {
  "2021": [issue("2021", "2"), issue("2021", "10"), issue("2021", "9")],
  "2022": [issue("2022", "3"), issue("2022", "1")]
};

describe("getDefaultIssue", () => {
  it("is the latest issue of the latest year", () => {
    expect(getDefaultIssue(issuesByYear, false)).toEqual(issue("2022", "3"));
  });

  it("is the first listed issue of the latest year for a yearbook", () => {
    expect(getDefaultIssue(issuesByYear, true)).toEqual(issue("2022", "3"));
    expect(
      getDefaultIssue(
        { "2022": [issue("2022", "1"), issue("2022", "3")] },
        true
      )
    ).toEqual(issue("2022", "1"));
  });

  it("is nothing when there are no issues", () => {
    expect(getDefaultIssue({}, false)).toBeNull();
  });
});

describe("getIssuePicker", () => {
  const pickerFor = (selectedIssue: PeriodicalEdition) => {
    const onSelectIssue = vi.fn();
    const picker = getIssuePicker({
      issuesByYear,
      selectedIssue,
      onSelectIssue
    });

    return { picker, onSelectIssue };
  };

  it("offers the years, and the volumes of the selected issue's year in order", () => {
    const { picker } = pickerFor(issue("2021", "9"));

    expect(picker.years).toEqual(["2021", "2022"]);
    expect(picker.selectedYear).toBe("2021");
    expect(picker.volumesOfSelectedYear).toEqual(["2", "9", "10"]);
  });

  it("selects the latest issue of a year that is picked", () => {
    const { picker, onSelectIssue } = pickerFor(issue("2022", "1"));

    picker.selectYear("2021");

    expect(onSelectIssue).toHaveBeenCalledWith(issue("2021", "10"));
  });

  it("selects a volume within the selected issue's year", () => {
    const { picker, onSelectIssue } = pickerFor(issue("2021", "9"));

    picker.selectVolume("2");

    expect(onSelectIssue).toHaveBeenCalledWith(issue("2021", "2"));
  });
});
