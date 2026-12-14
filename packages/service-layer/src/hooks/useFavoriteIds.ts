"use client"

import { type UseQueryOptions, type UseQueryResult, useQuery } from "@tanstack/react-query"

import { useServiceLayerConfig } from "../context/ServiceLayerContext"
import { favoriteIdsQuery } from "../queries/favorites"
import type { favoriteIdsQueryKey } from "../queries/favorites"
import { canUseFavorites } from "./internal"

type FavoriteIdsQueryKey = ReturnType<typeof favoriteIdsQueryKey>

type UseFavoriteIdsOptions = Omit<
  UseQueryOptions<string[], Error, string[], FavoriteIdsQueryKey>,
  "queryKey" | "queryFn" | "enabled"
> & { enabled?: boolean }

// The id of every work on the list, newest first: what tells whether a work is
// a favorite. Shares its invalidation with useFavorites.
export const useFavoriteIds = (
  options?: UseFavoriteIdsOptions
): UseQueryResult<string[], Error> => {
  const config = useServiceLayerConfig()
  const { enabled = true, ...restOptions } = options ?? {}
  return useQuery({
    ...favoriteIdsQuery(config),
    ...restOptions,
    enabled: canUseFavorites(config) && enabled,
  })
}
