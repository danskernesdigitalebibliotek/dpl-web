import { queryOptions } from "@tanstack/react-query"

import { getFavoriteIds, getFavorites } from "../favorites"
import type { ServiceLayerConfig } from "../types"
import { serviceLayerNamespace } from "./namespace"

// Prefix of favoritesQueryKey: every page of the list.
export const favoritesQueryKeyPrefix = () => [serviceLayerNamespace, "favorites"] as const

export const favoritesQueryKey = (limit: number) => [...favoritesQueryKeyPrefix(), limit] as const

export const favoritesQuery = (config: ServiceLayerConfig, limit: number) =>
  queryOptions({
    queryKey: favoritesQueryKey(limit),
    queryFn: () => getFavorites(config, { limit }),
  })

export const favoriteIdsQueryKey = () => [...favoritesQueryKeyPrefix(), "ids"] as const

export const favoriteIdsQuery = (config: ServiceLayerConfig) =>
  queryOptions({
    queryKey: favoriteIdsQueryKey(),
    queryFn: () => getFavoriteIds(config),
  })
