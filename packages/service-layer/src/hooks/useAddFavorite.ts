"use client"

import {
  type UseMutationOptions,
  type UseMutationResult,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"

import { useServiceLayerConfig } from "../context/ServiceLayerContext"
import { addFavorite } from "../favorites"
import { favoritesQueryKeyRoot } from "../queries/favorites"

type UseAddFavoriteOptions = Omit<UseMutationOptions<void, Error, string>, "mutationFn">

export const useAddFavorite = (
  options?: UseAddFavoriteOptions
): UseMutationResult<void, Error, string> => {
  const config = useServiceLayerConfig()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: workId => addFavorite(config, workId),
    onSuccess: (data, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({ queryKey: favoritesQueryKeyRoot() })
      options?.onSuccess?.(data, variables, onMutateResult, context)
    },
    ...options,
  })
}
