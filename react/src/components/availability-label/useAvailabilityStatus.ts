import { AvailabilityV3 } from "../../core/fbs/model";
import { AvailabilitySource } from "../../core/utils/helpers/availability-source";
import { Loadable, toLoadable } from "../../core/utils/helpers/loadable";
import {
  getAvailabilityStatusOfRecords,
  resolvePhysicalAvailabilityStatus
} from "../../core/utils/helpers/physical-reservation";
import { AvailabilityStatus } from "../../core/utils/types/availability-status";
import useGetAvailability from "../../core/utils/useGetAvailability";
import useOnlineAvailabilityData from "./useOnlineAvailabilityData";

type UseAvailabilityStatusArguments<Source> = {
  source: Source;
  /**
   * The FBS availability of the material, when the caller has already asked
   * for it. Without it a physical material is asked about here.
   */
  physicalAvailability?: Loadable<AvailabilityV3[]>;
};

/**
 * Whether a material is available, asked of whoever knows. Without a source
 * nobody is asked and there is no answer.
 */
export function useAvailabilityStatus(
  args: UseAvailabilityStatusArguments<AvailabilitySource>
): AvailabilityStatus;
export function useAvailabilityStatus(
  args: UseAvailabilityStatusArguments<AvailabilitySource | null>
): AvailabilityStatus | null;
export function useAvailabilityStatus({
  source,
  physicalAvailability
}: UseAvailabilityStatusArguments<AvailabilitySource | null>) {
  const fetchedAvailability = useGetAvailability({
    faustIds: source?.kind === "physical" ? source.faustIds : [],
    options: {
      query: { enabled: source?.kind === "physical" && !physicalAvailability }
    }
  });
  const onlineAvailability = useOnlineAvailabilityData({
    enabled: source?.kind === "online",
    identifier: source?.kind === "online" ? source.identifier : null
  });

  if (!source) {
    return null;
  }

  switch (source.kind) {
    case "always-available":
      return "available";

    case "physical":
      // The answer asked for here is about these records and no others.
      return physicalAvailability
        ? resolvePhysicalAvailabilityStatus({
            availability: physicalAvailability,
            faustIds: source.faustIds
          })
        : getAvailabilityStatusOfRecords(toLoadable(fetchedAvailability));

    case "online":
      if (onlineAvailability.isLoading) {
        return "loading";
      }

      return onlineAvailability.isAvailable ? "available" : "unavailable";
  }
}
