import { type WorkRecord } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { useConfig } from "./config";
import { getFaustIds } from "./helpers/record";
import { useGetHoldings } from "../../apps/material/helper";
import { Pid } from "./types/ids";

const useReservableFromAnotherLibrary = (
  records: readonly WorkRecord[]
): {
  reservablePidsFromAnotherLibrary: Pid[];
  materialIsReservableFromAnotherLibrary: boolean;
} => {
  const config = useConfig();
  const { data: holdingsData } = useGetHoldings({
    faustIds: getFaustIds(records),
    blacklist: "availability",
    config
  });

  // If there is no holdings data or if there are holdings that are reservable, we return an empty array.
  // Because we use the array length to determine if we should show the button or not.
  if (holdingsData?.some(({ reservable }) => reservable === true)) {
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
