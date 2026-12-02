import { groupBy, partition } from "lodash";
import {
  HoldingsForBibliographicalRecordLogisticsV1,
  HoldingsLogisticsV1
} from "../../core/fbs/model";
import { convertPostIdToFaustId } from "../../core/utils/helpers/general";
import { totalAvailableMaterials } from "../../core/utils/helpers/holdings";
import { Manifestation } from "../../core/utils/types/entities";
import { PeriodicalEdition } from "../material/periodical/helper";
import { ManifestationHoldings } from "./types";

export const getLocationArray = (
  holdingsLogistics: HoldingsLogisticsV1
): string[] => {
  const { logisticsPlacement, lmsPlacement } = holdingsLogistics;

  if (logisticsPlacement?.length) {
    return (
      logisticsPlacement
        // Remove the first element, which is always the library name
        .slice(1)
        .filter((item): item is string => Boolean(item))
    );
  }

  if (lmsPlacement) {
    const { department, location, sublocation } = lmsPlacement;
    return [department?.title, location?.title, sublocation?.title].filter(
      (item): item is string => Boolean(item)
    );
  }

  return [];
};

export const getFindOnShelfLocationText = (
  locationArray: (string | undefined)[]
) => {
  return locationArray.join(" · ");
};

export const isAnyManifestationAvailableOnBranch = (
  libraryBranches: ManifestationHoldings
) => {
  return libraryBranches.some((libraryBranch) => {
    return libraryBranch.holding.materials.some((material) => {
      return material.available;
    });
  });
};

export const totalBranchesHaveMaterial = (
  manifestationHoldings: ManifestationHoldings[]
) => {
  return manifestationHoldings.filter((branchManifestationHoldings) => {
    return isAnyManifestationAvailableOnBranch(branchManifestationHoldings);
  }).length;
};

const isOfPeriodical =
  (selectedPeriodical: PeriodicalEdition) =>
  (material: HoldingsLogisticsV1["materials"][number]) =>
    material.periodical?.volumeNumber === selectedPeriodical.volumeNumber &&
    material.periodical.volumeYear === selectedPeriodical.volumeYear;

const byBranchTitle = (a: ManifestationHoldings, b: ManifestationHoldings) =>
  a[0].holding.branch.title.localeCompare(b[0].holding.branch.title, "da-DK");

// Branch ids ending in "00" belong to main libraries.
const isMainBranch = (branchHoldings: ManifestationHoldings) =>
  branchHoldings[0].holding.branch.branchId.endsWith("00");

/**
 * Turns the holdings FBS returns per record into what the find on shelf modal
 * lists: one entry per branch, holding the editions the branch has.
 *
 * Main libraries come first, then branches with an available copy, then the
 * rest, each group in alphabetical order. With a periodical issue selected,
 * only copies of that issue are counted.
 */
export const groupHoldingsByBranch = ({
  holdingsRecords,
  manifestations,
  selectedPeriodical,
  blacklistedBranchIds
}: {
  holdingsRecords: HoldingsForBibliographicalRecordLogisticsV1[];
  manifestations: Manifestation[];
  selectedPeriodical: PeriodicalEdition | null;
  blacklistedBranchIds: string[];
}): ManifestationHoldings[] => {
  const editionHoldings = holdingsRecords.flatMap((record) => {
    const manifestation = manifestations.find(
      ({ pid }) => convertPostIdToFaustId(pid) === record.recordId
    );

    return manifestation
      ? record.holdings.map((holding) => ({ manifestation, holding }))
      : [];
  });
  const editionHoldingsOfIssue = selectedPeriodical
    ? editionHoldings.map(({ manifestation, holding }) => ({
        manifestation,
        holding: {
          ...holding,
          materials: holding.materials.filter(
            isOfPeriodical(selectedPeriodical)
          )
        }
      }))
    : editionHoldings;
  const holdingsByBranch = Object.values(
    groupBy(editionHoldingsOfIssue, ({ holding }) => holding.branch.branchId)
  );
  // The holdings were fetched without the blacklisted branches, but the
  // branch list comes from a second source, so they are left out here too.
  const allowedBranches = holdingsByBranch.filter(
    (branchHoldings) =>
      !blacklistedBranchIds.includes(branchHoldings[0].holding.branch.branchId)
  );
  const [availableBranches, unavailableBranches] = partition(
    allowedBranches,
    isAnyManifestationAvailableOnBranch
  );
  const branchesByAvailability = [
    ...availableBranches.sort(byBranchTitle),
    ...unavailableBranches.sort(byBranchTitle)
  ];
  const [mainBranches, otherBranches] = partition(
    branchesByAvailability,
    isMainBranch
  );

  return [...mainBranches, ...otherBranches];
};

/** Leaves out the editions, and then the branches, with no available copy. */
export const withoutUnavailableHoldings = (
  branches: ManifestationHoldings[]
): ManifestationHoldings[] => {
  const branchesWithAvailableEditionsOnly = branches.map((branchHoldings) =>
    branchHoldings.filter(
      ({ holding }) => totalAvailableMaterials(holding.materials) > 0
    )
  );

  return branchesWithAvailableEditionsOnly.filter(
    (branchHoldings) => branchHoldings.length > 0
  );
};
