import { useEffect } from "react";
import { parseAsString, useQueryState } from "nuqs";
import { Work } from "../../core/utils/types/entities";
import { resolveMaterialTypeSelection } from "./helper";

/**
 * The material type the material page shows, with its manifestations. The
 * `?type` query parameter holds the requested type, and a missing or unknown
 * type is replaced in the URL by the fallback that is shown.
 */
export const useMaterialTypeSelectionFromUrl = (work: Work | null) => {
  // For reading and writing the `?type` query parameter in the URL
  const [requestedMaterialType, setRequestedMaterialType] = useQueryState(
    "type",
    parseAsString
  );

  const materialTypeSelection = work
    ? resolveMaterialTypeSelection(work, requestedMaterialType)
    : null;
  const resolvedMaterialType = materialTypeSelection?.materialType ?? null;

  // Write a fallback selection back, so the URL always names what is shown.
  useEffect(() => {
    if (
      resolvedMaterialType &&
      resolvedMaterialType !== requestedMaterialType
    ) {
      setRequestedMaterialType(resolvedMaterialType);
    }
  }, [resolvedMaterialType, requestedMaterialType, setRequestedMaterialType]);

  return {
    materialTypeSelection,
    selectMaterialType: setRequestedMaterialType
  };
};
