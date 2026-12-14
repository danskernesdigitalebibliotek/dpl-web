import {
  type WorkRecord,
  useHoldings
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { getFaustIds } from "./helpers/record";
import { useExcludedBranches } from "./helpers/excluded-branches";
import { Pid } from "./types/ids";

const useReservableFromAnotherLibrary = (
  records: readonly WorkRecord[]
): {
  reservablePidsFromAnotherLibrary: Pid[];
  materialIsReservableFromAnotherLibrary: boolean;
} => {
  const { data: holdingsData } = useHoldings(
    getFaustIds(records),
    useExcludedBranches("availability")
  );

  // If there is no holdings data or if there are holdings that are reservable, we return an empty array.
  // Because we use the array length to determine if we should show the button or not.
  if (holdingsData?.records.some(({ reservable }) => reservable)) {
    return {
      reservablePidsFromAnotherLibrary: [],
      materialIsReservableFromAnotherLibrary: false
    };
  }

  const reservablePidsFromAnotherLibrary = records
    .filter(({ otherCatalogues }) =>
      otherCatalogues.some((code) => code.startsWith("OVE"))
    )
    .map(({ pid }) => pid);

  const materialIsReservableFromAnotherLibrary = Boolean(
    reservablePidsFromAnotherLibrary.length
  );

  return {
    reservablePidsFromAnotherLibrary,
    materialIsReservableFromAnotherLibrary
  };
};

export default useReservableFromAnotherLibrary;
