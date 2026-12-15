"use client"

import type { UseQueryResult } from "@tanstack/react-query"

import { canUseFavorites } from "../favorites"
import { favoriteIdsQuery } from "../queries/favorites"
import type { favoriteIdsQueryKey } from "../queries/favorites"
import { type GatedQueryOptions, useGatedQuery } from "./internal"

// The id of every work on the list, newest first: what tells whether a work is
// a favorite. Shares its invalidation with useFavorites.
export const useFavoriteIds = (
  options?: GatedQueryOptions<string[], ReturnType<typeof favoriteIdsQueryKey>>
): UseQueryResult<string[], Error> =>
  useGatedQuery({ query: favoriteIdsQuery, options, gate: canUseFavorites })
