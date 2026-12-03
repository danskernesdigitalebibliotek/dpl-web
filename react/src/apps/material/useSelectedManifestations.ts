import { useEffect, useMemo } from "react";
import {
  divideManifestationsByMaterialType,
  getBestMaterialTypeForWork
} from "../../core/utils/helpers/manifestation-material-type";
import {
  isNonEmpty,
  NonEmptyArray
} from "../../core/utils/helpers/non-empty-array";
import { Manifestation, Work } from "../../core/utils/types/entities";

/** The manifestations of the selected material type. There is always one. */
export type ManifestationSelection = {
  materialType: string;
  manifestations: NonEmptyArray<Manifestation>;
};

/**
 * Picks the manifestations the page shows: those of the requested material
 * type when the work has any, else those of the work's best material type.
 */
export const selectManifestations = (
  work: Work,
  requestedMaterialType: string | null
): ManifestationSelection | null => {
  const manifestationsByMaterialType = divideManifestationsByMaterialType(
    work.manifestations.all
  );
  const bestMaterialType = getBestMaterialTypeForWork(work);
  const candidateTypes = [requestedMaterialType, bestMaterialType];
  const materialType = candidateTypes.find(
    (type) => type && manifestationsByMaterialType[type]
  );
  const manifestations = materialType
    ? manifestationsByMaterialType[materialType]
    : [];

  if (!materialType || !isNonEmpty(manifestations)) {
    return null;
  }

  return { materialType, manifestations };
};

/**
 * The selection for the material type in the URL. When the URL names no type,
 * or one the work does not have, the type that was picked is written back.
 */
export const useSelectedManifestations = ({
  work,
  materialType,
  setMaterialType
}: {
  work: Work;
  materialType: string | null;
  setMaterialType: (materialType: string) => void;
}) => {
  const selection = useMemo(
    () => selectManifestations(work, materialType),
    [work, materialType]
  );
  const selectedMaterialType = selection?.materialType;

  useEffect(() => {
    if (selectedMaterialType && selectedMaterialType !== materialType) {
      setMaterialType(selectedMaterialType);
    }
  }, [selectedMaterialType, materialType, setMaterialType]);

  return selection;
};
