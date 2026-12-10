import { type BranchHoldings } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";

export const getLocationArray = ({
  logisticsPlacement,
  department,
  location,
  sublocation
}: BranchHoldings): string[] => {
  if (logisticsPlacement.length) {
    return (
      logisticsPlacement
        // Remove the first element, which is always the library name
        .slice(1)
        .filter(Boolean)
    );
  }

  return [department, location, sublocation].filter((item): item is string =>
    Boolean(item)
  );
};

export const getFindOnShelfLocationText = (
  locationArray: (string | undefined)[]
) => {
  return locationArray.join(" · ");
};
