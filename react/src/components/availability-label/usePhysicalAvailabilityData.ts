import { useRecordsAvailability } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { useExcludedBranches } from "../../core/utils/helpers/excluded-branches";
import { FaustId } from "../../core/utils/types/ids";
import { isArticleByLabelText } from "./helper";

const usePhysicalAvailabilityData = ({
  enabled,
  faustIds,
  manifestText
}: {
  enabled: boolean;
  faustIds: FaustId[] | null;
  manifestText: string;
}) => {
  const { isLoading, data } = useRecordsAvailability(
    faustIds ?? [],
    useExcludedBranches("availability"),
    {
      // FBS availability is responsible for handling availability for
      // physical items. This will be the majority of all materials so we use
      // this for everything except materials that are explicitly online.
      enabled:
        enabled && faustIds !== null && !isArticleByLabelText(manifestText)
    }
  );

  // If hook is not enabled make it clear that the loading and availability status is unknown.
  if (!enabled) {
    return {
      isLoading: null,
      isAvailable: null
    };
  }

  // Articles are always available.
  if (isArticleByLabelText(manifestText)) {
    return {
      isLoading: false,
      isAvailable: true
    };
  }

  // If we do not have data yet, return loading state.
  if (!data) {
    return {
      isLoading,
      isAvailable: null
    };
  }

  // If we have data, check if any of the items are available.
  if (data.records.some((item) => item.available)) {
    return {
      isLoading: false,
      isAvailable: true
    };
  }

  // Otherwise the manifestation is not available.
  return {
    isLoading: false,
    isAvailable: false
  };
};

export default usePhysicalAvailabilityData;
