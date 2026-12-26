import { queryOptions } from "@tanstack/react-query"

import { getFavoriteIds, getFavorites } from "../favorites"
import type { ServiceLayerConfig } from "../types"
import { serviceLayerNamespace } from "./namespace"

// Prefix of favoritesQueryKey: everything read from the list.
export const favoritesQueryKeyPrefix = () => [serviceLayerNamespace, "favorites"] as const

export const favoritesQueryKey = () => [...favoritesQueryKeyPrefix(), "list"] as const

export const favoritesQuery = (config: ServiceLayerConfig) =>
  queryOptions({
    queryKey: favoritesQueryKey(),
    queryFn: () => getFavorites(config),
  })

export const favoriteIdsQueryKey = () => [...favoritesQueryKeyPrefix(), "ids"] as const

export const favoriteIdsQuery = (config: ServiceLayerConfig) =>
  queryOptions({
    queryKey: favoriteIdsQueryKey(),
    queryFn: () => getFavoriteIds(config),
  })
