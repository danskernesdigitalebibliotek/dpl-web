import { useConfig } from "../config";

// Which of the library's blacklists to leave out of an FBS answer.
export type ExcludedBranches = "availability" | "pickup";

const configKeys: Record<ExcludedBranches, string> = {
  availability: "blacklistedAvailabilityBranchesConfig",
  pickup: "blacklistedPickupBranchesConfig"
};

/** The branch ids a holdings or availability request must leave out. */
export const useExcludedBranches = (excluded: ExcludedBranches): string[] => {
  const config = useConfig();
  return config(configKeys[excluded], {
    transformer: "stringToArray"
  }).filter(Boolean);
};
