"use client"

import { type UseQueryOptions, type UseQueryResult, useQuery } from "@tanstack/react-query"

import { useServiceLayerConfig } from "../context/ServiceLayerContext"
import { recordsAvailabilityQuery } from "../queries/availability"
import type { recordsAvailabilityQueryKey } from "../queries/availability"
import type { RecordsAvailability } from "../types"

type RecordsAvailabilityQueryKey = ReturnType<typeof recordsAvailabilityQueryKey>

type UseRecordsAvailabilityOptions = Omit<
  UseQueryOptions<RecordsAvailability, Error, RecordsAvailability, RecordsAvailabilityQueryKey>,
  "queryKey" | "queryFn"
>

export const useRecordsAvailability = (
  recordIds: string[],
  excludeBranchIds: string[] = [],
  options?: UseRecordsAvailabilityOptions
): UseQueryResult<RecordsAvailability, Error> => {
  const config = useServiceLayerConfig()
  return useQuery({
    ...recordsAvailabilityQuery(config, recordIds, excludeBranchIds),
    ...options,
  })
}
