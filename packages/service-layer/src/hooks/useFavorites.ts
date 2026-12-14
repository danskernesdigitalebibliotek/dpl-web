"use client"

import { type UseQueryOptions, type UseQueryResult, useQuery } from "@tanstack/react-query"

import { useServiceLayerConfig } from "../context/ServiceLayerContext"
import { favoritesQuery } from "../queries/favorites"
import type { favoritesQueryKey } from "../queries/favorites"
import type { FavoritesList } from "../types"
import { canUseFavorites } from "./internal"

type FavoritesQueryKey = ReturnType<typeof favoritesQueryKey>

type UseFavoritesOptions = Omit<
  UseQueryOptions<FavoritesList, Error, FavoritesList, FavoritesQueryKey>,
  "queryKey" | "queryFn" | "enabled"
> & { enabled?: boolean }

export const useFavorites = (
  limit: number,
  options?: UseFavoritesOptions
): UseQueryResult<FavoritesList, Error> => {
  const config = useServiceLayerConfig()
  const { enabled = true, ...restOptions } = options ?? {}
  return useQuery({
    ...favoritesQuery(config, limit),
    ...restOptions,
    // Never fires without a session that may use the favorites, regardless of
    // the consumer's own `enabled` condition.
    enabled: canUseFavorites(config) && enabled,
  })
}
