"use client"

import { type UseQueryOptions, type UseQueryResult, useQuery } from "@tanstack/react-query"

import { useServiceLayerConfig } from "../context/ServiceLayerContext"
import { isResidentQuery } from "../queries/residency"
import type { isResidentQueryKey } from "../queries/residency"

type IsResidentQueryKey = ReturnType<typeof isResidentQueryKey>

type UseIsResidentOptions = Omit<
  UseQueryOptions<boolean, Error, boolean, IsResidentQueryKey>,
  "queryKey" | "queryFn" | "enabled"
> & { enabled?: boolean }

/** Whether the user lives in the municipality of the library with this agency id. */
export const useIsResident = (
  agencyId: string,
  options?: UseIsResidentOptions
): UseQueryResult<boolean, Error> => {
  const config = useServiceLayerConfig()
  const { enabled = true, ...restOptions } = options ?? {}
  return useQuery({
    ...isResidentQuery(config, agencyId),
    ...restOptions,
    // Patron-scoped: never fires without a patron session.
    enabled: (config.isPatronAuthenticated ?? true) && enabled,
  })
}
