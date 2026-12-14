"use client"

import { type UseQueryOptions, type UseQueryResult, useQuery } from "@tanstack/react-query"

import { useServiceLayerConfig } from "../context/ServiceLayerContext"
import { isFavouriteQuery } from "../queries/favourites"
import type { isFavouriteQueryKey } from "../queries/favourites"

type IsFavouriteQueryKey = ReturnType<typeof isFavouriteQueryKey>

type UseIsFavouriteOptions = Omit<
  UseQueryOptions<boolean, Error, boolean, IsFavouriteQueryKey>,
  "queryKey" | "queryFn" | "enabled"
> & { enabled?: boolean }

/** Whether the item (a work id) is on the patron's favourites. */
export const useIsFavourite = (
  itemId: string,
  options?: UseIsFavouriteOptions
): UseQueryResult<boolean, Error> => {
  const config = useServiceLayerConfig()
  const { enabled = true, ...restOptions } = options ?? {}
  return useQuery({
    ...isFavouriteQuery(config, itemId),
    ...restOptions,
    // Patron-scoped: never fires without a patron session.
    enabled: (config.isPatronAuthenticated ?? true) && enabled,
  })
}
