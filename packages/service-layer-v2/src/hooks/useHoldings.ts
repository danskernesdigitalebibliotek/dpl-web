"use client"

import { type UseQueryOptions, type UseQueryResult, useQuery } from "@tanstack/react-query"

import { useServiceLayerConfig } from "../context/ServiceLayerContext"
import { holdingsQuery } from "../queries/holdings"
import type { holdingsQueryKey } from "../queries/holdings"
import type { Holdings } from "../types"

type HoldingsQueryKey = ReturnType<typeof holdingsQueryKey>

type UseHoldingsOptions = Omit<
  UseQueryOptions<Holdings, Error, Holdings, HoldingsQueryKey>,
  "queryKey" | "queryFn"
>

export const useHoldings = (
  recordIds: string[],
  excludeBranchIds: string[] = [],
  options?: UseHoldingsOptions
): UseQueryResult<Holdings, Error> => {
  const config = useServiceLayerConfig()
  return useQuery({
    ...holdingsQuery(config, recordIds, excludeBranchIds),
    ...options,
  })
}
