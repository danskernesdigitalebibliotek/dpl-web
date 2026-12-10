import { mapValues, uniq } from "lodash";
import { type BranchHoldings } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";

export type PeriodicalEdition = {
  displayText: string;
  itemNumber: string;
  volume: string;
  volumeNumber: string;
  volumeYear: string;
};

export type GroupList = { [key: string]: PeriodicalEdition[] };

// This type is necessary to mimic structure of the return type for
// groupObjectArrayByProperty() where the keys are optionally undefined
// as opposed to PeriodicalEdition type defined above.
export type PartialPeriodicalEdition = Partial<
  Omit<PeriodicalEdition, "itemNumber">
> & { itemNumber: string };

export const getLatestEditionFromYear = <T extends string>(
  year: T,
  groupList: { [key in T]: string[] }
) => {
  return groupList[year][groupList[year].length - 1];
};

// This makes a array of all periodical editions
export function makePeriodicalEditionsFromHoldings(
  branches: readonly BranchHoldings[]
): PartialPeriodicalEdition[] {
  // Make all editions from holdings into one array, each with its itemNumber
  return branches.flatMap(({ materials }) =>
    materials.map(({ periodical, itemNumber }) => ({
      displayText: periodical?.displayText ?? undefined,
      volume: periodical?.volume ?? undefined,
      volumeNumber: periodical?.volumeNumber ?? undefined,
      volumeYear: periodical?.volumeYear ?? undefined,
      itemNumber
    }))
  );
}

export function filterAndSortPeriodicalEditions(baseData: {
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

export function handleSelectEdition(
  groupList: GroupList,
  year: string,
  editionToMatch: string,
  selectPeriodicalHandler: (selectedPeriodical: PeriodicalEdition) => void
) {
  const changedFullPeriodicalEdition = groupList[year].find((edition) => {
    return edition.volumeNumber === editionToMatch;
  });
  if (changedFullPeriodicalEdition) {
    selectPeriodicalHandler(changedFullPeriodicalEdition);
  }
}

export function handleSelectYear(
  year: string,
  setYear: (value: React.SetStateAction<string>) => void,
  selectPeriodicalHandler: (selectedPeriodical: PeriodicalEdition) => void,
  periodicalEditions: { [key: string]: string[] },
  groupList: GroupList
) {
  setYear(year);
  // Updates the selectedPeriodical to the first edition of the selected year.
  const changedEdition = getLatestEditionFromYear(year, periodicalEditions);
  handleSelectEdition(groupList, year, changedEdition, selectPeriodicalHandler);
}
