import { UseQueryOptions } from "@tanstack/react-query";
import { getHoldingsLogisticsV1, useGetHoldingsLogisticsV1 } from "../fbs/fbs";
import { UseConfigFunction } from "./config";
import { FaustId } from "./types/ids";
import { BlacklistType, getBlacklistedQueryArgs } from "./helpers/holdings";

export const useGetHoldings = ({
  faustIds,
  config,
  blacklist,
  options
}: {
  faustIds: FaustId[];
  config: UseConfigFunction;
  blacklist: BlacklistType;
  options?: {
    query?: Partial<
      UseQueryOptions<Awaited<ReturnType<typeof getHoldingsLogisticsV1>>>
    >;
  };
}) => {
  const { data, isLoading, isError } = useGetHoldingsLogisticsV1(
    getBlacklistedQueryArgs(faustIds, config, blacklist),
    options
  );
  return { data, isLoading, isError };
};
