import { first, groupBy, uniq } from "lodash";
import { orderManifestationsByYear } from "./general";
import { Manifestation, Work } from "../types/entities";
import { ManifestationMaterialType } from "../types/material-type";
import { NonEmptyArray } from "./non-empty-array";
import vitestData from "./__vitest_data__/manifestation-material-type";

/**
 * The material type a manifestation is listed, grouped and linked under.
 * A manifestation can carry several types; only the first one counts.
 */
export const getPrimaryMaterialType = (
  manifestation: Pick<Manifestation, "materialTypes">
): string | undefined =>
  first(manifestation.materialTypes)?.materialTypeSpecific.display;

const hasPrimaryMaterialType = (manifestation: Manifestation) =>
  getPrimaryMaterialType(manifestation) !== undefined;

/**
 * Groups manifestations by their primary material type. Manifestations
 * without a material type are left out.
 */
export const divideManifestationsByMaterialType = (
  manifestations: Manifestation[]
) => {
  const manifestationsWithType = manifestations.filter(hasPrimaryMaterialType);

  // A group only exists because a manifestation was put in it.
  return groupBy(manifestationsWithType, getPrimaryMaterialType) as {
    [materialType: string]: NonEmptyArray<Manifestation>;
  };
};

export const getManifestationsOrderByTypeAndYear = (
  manifestations: Manifestation[]
) => {
  const orderedByYear = orderManifestationsByYear(manifestations);
  const manifestationsByType = groupBy(
    orderedByYear,
    (manifestation) => getPrimaryMaterialType(manifestation) ?? "unknown"
  );
  const alphabeticalTypes = Object.keys(manifestationsByType).sort();

  return alphabeticalTypes.flatMap((type) => manifestationsByType[type]);
};

export const filterManifestationsByType = (
  type: string,
  manifestations: Manifestation[]
) =>
  manifestations.filter(
    (manifestation) => getPrimaryMaterialType(manifestation) === type
  );

export const getFirstBookManifestation = (manifestations: Manifestation[]) => {
  const dividedManifestations =
    divideManifestationsByMaterialType(manifestations);
  return first(dividedManifestations[ManifestationMaterialType.book]) ?? null;
};

/**
 * The material type a work page opens on when the URL names none: the type
 * of the best representation, else of the latest manifestation, else of the
 * first manifestation that has a type.
 */
export const getBestMaterialTypeForWork = (work: Work) => {
  const { bestRepresentation, latest, all } = work.manifestations;
  const candidates = [bestRepresentation, latest, ...all];
  const candidateWithType = candidates.find(
    (manifestation) => manifestation && hasPrimaryMaterialType(manifestation)
  );

  return candidateWithType
    ? getPrimaryMaterialType(candidateWithType)
    : undefined;
};

export const getManifestationBasedOnType = (
  work: Work,
  materialType: ManifestationMaterialType
): Manifestation => {
  const { bestRepresentation, all } = work.manifestations;

  const bestRepresentationMaterialType =
    getPrimaryMaterialType(bestRepresentation);

  if (materialType === bestRepresentationMaterialType) {
    return bestRepresentation;
  }
  // Filters and sorts the manifestations if the best representation does not match.
  const sortedManifestations = getManifestationsOrderByTypeAndYear(all);
  const filteredAndSortedManifestations = filterManifestationsByType(
    materialType,
    sortedManifestations
  );
  const newestFilteredAndSortedManifestation = first(
    filteredAndSortedManifestations
  );

  if (newestFilteredAndSortedManifestation) {
    return newestFilteredAndSortedManifestation;
  }
  // Fallback returning best representation.
  return bestRepresentation;
};

// Returns the requested material type only when the given manifestation
// actually has that type. If it does not, returns undefined so callers
// (e.g. URL construction) can fall back to the website's normal logic instead
// of forcing a type the work cannot satisfy.
//
// Pass the manifestation already resolved via getManifestationBasedOnType:
// that helper falls back to the best representation when the work has no
// manifestation of the requested type, so a non-matching type here means the
// work cannot satisfy it.
export const getAvailablePriorityMaterialType = (
  manifestation: Manifestation,
  materialType?: ManifestationMaterialType
): ManifestationMaterialType | undefined => {
  if (!materialType) {
    return undefined;
  }
  return getPrimaryMaterialType(manifestation) === materialType
    ? materialType
    : undefined;
};

/**
 * The distinct material types of a list of manifestations. By default only
 * each manifestation's primary type counts.
 */
export const getMaterialTypes = (
  manifestations: Manifestation[],
  onlyFirstType = true
) => {
  if (onlyFirstType) {
    const primaryTypes = manifestations
      .map(getPrimaryMaterialType)
      .filter((type) => type !== undefined);

    return uniq(primaryTypes) as ManifestationMaterialType[];
  }

  const allTypes = manifestations.flatMap((manifestation) =>
    manifestation.materialTypes.map((type) => type.materialTypeSpecific.display)
  );

  return uniq(allTypes) as ManifestationMaterialType[];
};

export const getMaterialType = (manifestations: Manifestation[]) => {
  const firstUniqueType = first(getMaterialTypes(manifestations));
  if (firstUniqueType) {
    return firstUniqueType;
  }
  // This should never happen.
  return "Unknown" as ManifestationMaterialType;
};

// ************** VITEST ***************
if (import.meta.vitest) {
  const { describe, expect, it } = import.meta.vitest;
  describe("divideManifestationsByMaterialType", () => {
    it("should divide manifestations by material type", () => {
      const {
        divideManifestationsByMaterialType: { manifestations }
      } = vitestData;

      const dividedManifestations =
        divideManifestationsByMaterialType(manifestations);

      expect(dividedManifestations).toMatchSnapshot();
    });
  });

  describe("getMaterialTypes", () => {
    const manifestations = [
      {
        materialTypes: [
          {
            materialTypeSpecific: {
              display: "artikel"
            }
          },
          {
            materialTypeSpecific: {
              display: "artikel (online)"
            }
          }
        ]
      }
    ] as Manifestation[];

    it("should be able to return only first entry material types from manifestations (default)", () => {
      const types = getMaterialTypes(manifestations);
      expect(types).toEqual(["artikel"]);
    });

    it("should be able to return all available material types from manifestations", () => {
      const types = getMaterialTypes(manifestations, false);
      expect(types).toEqual(["artikel", "artikel (online)"]);
    });
  });
}
