import {
  GetDigitalReservationRecommendationsQuery,
  useGetDigitalReservationRecommendationsQuery
} from "../../core/dbc-gateway/generated/graphql";
import { getMaterialTypes } from "../../core/utils/helpers/general";
import { WorkId } from "../../core/utils/types/ids";
import { ManifestationMaterialType } from "../../core/utils/types/material-type";
import { MaterialGridItemProps } from "../material-grid/MaterialGrid";

// `recommend` cannot filter by material type, so more are fetched than the
// success message shows.
const FETCH_LIMIT = 100;

type RecommendedWork =
  GetDigitalReservationRecommendationsQuery["recommend"]["result"][number]["work"];

/**
 * Whether the work has a manifestation of the material type, by the same rule
 * the material page picks manifestations by.
 */
const hasMaterialType = (
  work: RecommendedWork,
  materialType: ManifestationMaterialType
) => getMaterialTypes(work.manifestations.all).includes(materialType);

/**
 * The recommended works that exist in the material type, in the recommender's
 * order, each set to show and link to that type.
 */
export const selectRecommendationsOfType = (
  works: RecommendedWork[],
  materialType: ManifestationMaterialType
): MaterialGridItemProps[] => {
  const worksOfType = works.filter((work) =>
    hasMaterialType(work, materialType)
  );

  return worksOfType.map((work) => ({
    wid: work.workId as WorkId,
    materialType
  }));
};

/**
 * Recommendations for a reserved work, limited to the material type that was
 * reserved - e-books for an e-book, audiobooks for an audiobook. Empty while
 * loading, and when the request fails.
 */
export const useDigitalReservationRecommendations = (
  workId: WorkId,
  pid: string,
  materialType: ManifestationMaterialType
): MaterialGridItemProps[] => {
  const { data } = useGetDigitalReservationRecommendationsQuery(
    { id: workId, pid, limit: FETCH_LIMIT },
    // The recommendations are an extra on a reservation that already
    // succeeded, so a failure hides them instead of replacing the success
    // message with an error.
    { throwOnError: false }
  );

  const works = data?.recommend.result.map(({ work }) => work) ?? [];

  return selectRecommendationsOfType(works, materialType);
};
