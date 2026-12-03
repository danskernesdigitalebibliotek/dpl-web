import { useMemo } from "react";
import {
  useGetMaterialGloballyQuery,
  useGetMaterialQuery,
  WorkMediumFragment
} from "../dbc-gateway/generated/graphql";
import { orderManifestationsByYear } from "./helpers/general";
import { Work } from "./types/entities";
import { WorkId } from "./types/ids";

type LoadedWork =
  | { status: "loading" }
  | { status: "not-found" }
  | { status: "found"; work: Work; workType: "local" | "global" };

/**
 * Turns a fetched work into the one the page works with. Its manifestations
 * are put newest first, which is the order the page lists material types and
 * picks an edition in.
 */
const toWork = (fetchedWork: WorkMediumFragment): Work => {
  // The generated type has plain strings where Work has pid and work id types.
  const work = fetchedWork as Work;

  return {
    ...work,
    manifestations: {
      ...work.manifestations,
      all: orderManifestationsByYear(work.manifestations.all)
    }
  };
};

/**
 * Loads a work from the library's own catalogue, falling back to the global
 * catalogue when the library does not have it.
 */
export const useGetWork = (wid: WorkId): LoadedWork => {
  const localWork = useGetMaterialQuery({ wid });
  const localWorkIsMissing = localWork.isSuccess && !localWork.data.work;
  const globalWork = useGetMaterialGloballyQuery(
    { wid },
    { enabled: localWorkIsMissing }
  );

  const fetchedLocalWork = localWork.data?.work;
  const fetchedGlobalWork = globalWork.data?.work;
  const fetchedWork = fetchedLocalWork ?? fetchedGlobalWork;
  // Memoised so the page gets the same work for as long as the answer is the
  // same, which the components that only depend on the work rely on.
  const work = useMemo(
    () => (fetchedWork ? toWork(fetchedWork) : null),
    [fetchedWork]
  );

  if (work) {
    return {
      status: "found",
      work,
      workType: fetchedLocalWork ? "local" : "global"
    };
  }

  if (localWorkIsMissing && globalWork.isSuccess) {
    return { status: "not-found" };
  }

  return { status: "loading" };
};
