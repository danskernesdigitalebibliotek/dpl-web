import { UseQueryOptions } from "@tanstack/react-query";
import { getAvailabilityV3, useGetAvailabilityV3 } from "../fbs/fbs";
import { useConfig } from "./config";
import { FaustId } from "./types/ids";
import { getBlacklistedQueryArgs } from "./helpers/holdings";

const useGetAvailability = ({
  faustIds,
  options
}: {
  faustIds: FaustId[];
  options?: {
    query?: Partial<
      UseQueryOptions<Awaited<ReturnType<typeof getAvailabilityV3>>>
    >;
  };
}) => {
  const config = useConfig();

  return useGetAvailabilityV3(
    getBlacklistedQueryArgs(faustIds, config, "availability"),
    options
  );
};

export default useGetAvailability;
