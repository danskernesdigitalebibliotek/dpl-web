import { mapValues, uniq } from "lodash";
import { HoldingsLogisticsV1, Periodical } from "../../../core/fbs/model";
import { groupObjectArrayByProperty } from "../../../core/utils/helpers/general";

export type PeriodicalEdition = {
  displayText: string;
  itemNumber: string;
  volume: string;
  volumeNumber: string;
  volumeYear: string;
};

export type GroupList = { [key: string]: PeriodicalEdition[] };

// What a material in the holdings says about its issue. Unlike a
// PeriodicalEdition, any of it can be missing.
interface PartialPeriodicalEdition extends Omit<Periodical, "displayText"> {
  itemNumber: string;
  displayText?: string;
}

const makePeriodicalEditionsFromHoldings = (holdings: HoldingsLogisticsV1[]) =>
  holdings.flatMap((holding) =>
    holding.materials.map((material) => ({
      ...material.periodical,
      itemNumber: material.itemNumber
    }))
  );

function filterAndSortPeriodicalEditions(baseData: {
  [key: string]: PartialPeriodicalEdition[];
}) {
  const yearVolumes = mapValues(baseData, (editions) => {
    return editions.map((edition) => edition.volumeNumber);
  });
  const yearVolumesSorted = mapValues(yearVolumes, (volumes) => {
    const volumesNoUndefined = volumes.filter((volume) => !!volume);
    return (volumesNoUndefined as string[]).sort((a, b) => {
      return a.localeCompare(b, "da-DK", { numeric: true });
    });
  });
  const yearVolumesSortedUnique = mapValues(yearVolumesSorted, (volumes) => {
    return uniq(volumes);
  });
  return yearVolumesSortedUnique;
}

/** The issues found in the holdings of a periodical, by the year they came out. */
export const groupIssuesByYear = (holdings: HoldingsLogisticsV1[]) =>
  groupObjectArrayByProperty(
    makePeriodicalEditionsFromHoldings(holdings),
    "volumeYear"
  ) as GroupList;

const findIssue = (
  issuesByYear: GroupList,
  year: string,
  volumeNumber: string
) => issuesByYear[year]?.find((issue) => issue.volumeNumber === volumeNumber);

type VolumesByYear = ReturnType<typeof filterAndSortPeriodicalEditions>;

const getLatestIssueOfYear = (
  issuesByYear: GroupList,
  volumesByYear: VolumesByYear,
  year: string
) => {
  const latestVolume = volumesByYear[year]?.at(-1);

  return latestVolume === undefined
    ? undefined
    : findIssue(issuesByYear, year, latestVolume);
};

/**
 * The issue a periodical opens on: the latest one of the latest year. A
 * yearbook has one issue a year, which is the first one listed.
 */
export const getDefaultIssue = (
  issuesByYear: GroupList,
  isReleasedYearly: boolean
): PeriodicalEdition | null => {
  const latestYear = Object.keys(issuesByYear).sort().pop();

  if (!latestYear) {
    return null;
  }

  const issue = isReleasedYearly
    ? issuesByYear[latestYear][0]
    : getLatestIssueOfYear(
        issuesByYear,
        filterAndSortPeriodicalEditions(issuesByYear),
        latestYear
      );

  return issue ?? null;
};

/**
 * What an issue picker offers, given the issue that is selected: the years,
 * the volumes of the selected year, and what picking one of them selects.
 */
export const getIssuePicker = ({
  issuesByYear,
  selectedIssue,
  onSelectIssue
}: {
  issuesByYear: GroupList;
  selectedIssue: PeriodicalEdition;
  onSelectIssue: (issue: PeriodicalEdition) => void;
}) => {
  const volumesByYear = filterAndSortPeriodicalEditions(issuesByYear);
  const selectedYear = selectedIssue.volumeYear;
  const select = (issue: PeriodicalEdition | undefined) => {
    if (issue) {
      onSelectIssue(issue);
    }
  };

  return {
    years: Object.keys(volumesByYear).sort(),
    selectedYear,
    volumesOfSelectedYear: volumesByYear[selectedYear] ?? [],
    // Picking a year selects its latest issue.
    selectYear: (year: string) =>
      select(getLatestIssueOfYear(issuesByYear, volumesByYear, year)),
    selectVolume: (volumeNumber: string) =>
      select(findIssue(issuesByYear, selectedYear, volumeNumber))
  };
};
