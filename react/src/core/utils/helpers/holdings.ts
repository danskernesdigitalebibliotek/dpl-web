import {
  HoldingsForBibliographicalRecordLogisticsV1,
  HoldingsLogisticsV1
} from "../../fbs/model";
import { UseConfigFunction } from "../config";
import { FaustId } from "../types/ids";

export const getTotalHoldings = (
  holdings: HoldingsForBibliographicalRecordLogisticsV1[]
) => {
  return holdings.reduce((acc, curr) => {
    return (
      acc +
      curr.holdings.reduce((accumulator, current) => {
        return accumulator + current.materials.length;
      }, 0)
    );
  }, 0);
};

export const getTotalReservations = (
  holdings: HoldingsForBibliographicalRecordLogisticsV1[]
) => {
  return holdings.reduce((acc, curr) => {
    return acc + curr.reservations;
  }, 0);
};

export const totalAvailableMaterials = (
  materials: HoldingsLogisticsV1["materials"]
) => {
  return materials.reduce((acc, curr) => (curr.available ? acc + 1 : acc), 0);
};

export type BlacklistType = "availability" | "pickup";

const blacklistConfigKeys: Record<BlacklistType, string> = {
  availability: "blacklistedAvailabilityBranchesConfig",
  pickup: "blacklistedPickupBranchesConfig"
};

/** The FBS query arguments for the given records, without the branches on a blacklist. */
export const getBlacklistedQueryArgs = (
  faustIds: FaustId[],
  config: UseConfigFunction,
  blacklistType: BlacklistType
) => {
  const configuredBranches = config(blacklistConfigKeys[blacklistType], {
    transformer: "stringToArray"
  });
  const blacklistedBranches = configuredBranches.filter((branch) => branch);

  return {
    recordid: faustIds,
    ...(blacklistedBranches.length > 0 ? { exclude: blacklistedBranches } : {})
  };
};
