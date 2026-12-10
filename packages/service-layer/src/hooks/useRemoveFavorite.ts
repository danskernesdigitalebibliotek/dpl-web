"use client"

import {
  type UseMutationOptions,
  type UseMutationResult,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"

import { useServiceLayerConfig } from "../context/ServiceLayerContext"
import { removeFavorite } from "../favorites"
import { favoritesQueryKeyRoot } from "../queries/favorites"

type UseRemoveFavoriteOptions = Omit<UseMutationOptions<void, Error, string>, "mutationFn">

export const useRemoveFavorite = (
  options?: UseRemoveFavoriteOptions
): UseMutationResult<void, Error, string> => {
  const config = useServiceLayerConfig()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: workId => removeFavorite(config, workId),
    onSuccess: (data, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({ queryKey: favoritesQueryKeyRoot() })
      options?.onSuccess?.(data, variables, onMutateResult, context)
    },
    ...options,
  })
}
