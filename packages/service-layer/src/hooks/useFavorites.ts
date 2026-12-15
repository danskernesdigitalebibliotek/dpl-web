"use client"

import type { UseQueryResult } from "@tanstack/react-query"

import { canUseFavorites } from "../favorites"
import { favoritesQuery } from "../queries/favorites"
import type { favoritesQueryKey } from "../queries/favorites"
import type { FavoritesList } from "../types"
import { type GatedQueryOptions, useGatedQuery } from "./internal"

export const useFavorites = (
  limit: number,
  options?: GatedQueryOptions<FavoritesList, ReturnType<typeof favoritesQueryKey>>
): UseQueryResult<FavoritesList, Error> =>
  useGatedQuery({
    query: config => favoritesQuery(config, limit),
    options,
    gate: canUseFavorites,
  })
