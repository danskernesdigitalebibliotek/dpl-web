"use client"

import {
  type UseMutationOptions,
  type UseMutationResult,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"

import { useServiceLayerConfig } from "../context/ServiceLayerContext"
import { favoritesQueryKeyRoot } from "../queries/favorites"
import type { ServiceLayerConfig } from "../types"

export type FavoritesMutationOptions = Omit<UseMutationOptions<void, Error, string>, "mutationFn">

// A change to one work on the list; every page of the list is refetched after it.
export const useFavoritesMutation = (
  mutate: (config: ServiceLayerConfig, workId: string) => Promise<void>,
  options?: FavoritesMutationOptions
): UseMutationResult<void, Error, string> => {
  const config = useServiceLayerConfig()
  const queryClient = useQueryClient()
  const { onSuccess, ...restOptions } = options ?? {}
  return useMutation({
    ...restOptions,
    mutationFn: workId => mutate(config, workId),
    onSuccess: (data, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({ queryKey: favoritesQueryKeyRoot() })
      onSuccess?.(data, variables, onMutateResult, context)
    },
  })
}
