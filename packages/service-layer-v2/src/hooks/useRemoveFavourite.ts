"use client"

import {
  type UseMutationOptions,
  type UseMutationResult,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"

import { useServiceLayerConfig } from "../context/ServiceLayerContext"
import { removeFavourite } from "../favourites"
import { isFavouriteQueryKey } from "../queries/favourites"

type UseRemoveFavouriteOptions = Omit<UseMutationOptions<void, Error, string>, "mutationFn">

/** Removes the item (a work id) from the patron's favourites. */
export const useRemoveFavourite = (
  options?: UseRemoveFavouriteOptions
): UseMutationResult<void, Error, string> => {
  const config = useServiceLayerConfig()
  const queryClient = useQueryClient()
  return useMutation({
    // Spread first: a consumer's onSuccess is called from ours below, and must
    // not replace it and skip the cache update.
    ...options,
    mutationFn: itemId => removeFavourite(config, itemId),
    onSuccess: (data, itemId, onMutateResult, context) => {
      queryClient.setQueryData(isFavouriteQueryKey(itemId), false)
      options?.onSuccess?.(data, itemId, onMutateResult, context)
    },
  })
}
