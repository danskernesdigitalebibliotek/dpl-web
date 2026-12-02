import {
  useGetMaterialGloballyQuery,
  useGetMaterialQuery
} from "../dbc-gateway/generated/graphql";
import { Work } from "./types/entities";
import { WorkId } from "./types/ids";

export type LoadedWork =
  | { status: "loading" }
  | { status: "not-found" }
  | { status: "found"; work: Work; workType: "local" | "global" };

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

  if (localWork.data?.work) {
    // The generated type has plain strings where Work has pid and work id types.
    return {
      status: "found",
      work: localWork.data.work as Work,
      workType: "local"
    };
  }

  if (globalWork.data?.work) {
    return {
      status: "found",
      work: globalWork.data.work as Work,
      workType: "global"
    };
  }

  if (localWorkIsMissing && globalWork.isSuccess) {
    return { status: "not-found" };
  }

  return { status: "loading" };
};
