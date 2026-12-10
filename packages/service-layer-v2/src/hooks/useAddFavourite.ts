"use client"

import {
  type UseMutationOptions,
  type UseMutationResult,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"

import { useServiceLayerConfig } from "../context/ServiceLayerContext"
import { addFavourite } from "../favourites"
import { isFavouriteQueryKey } from "../queries/favourites"

type UseAddFavouriteOptions = Omit<UseMutationOptions<void, Error, string>, "mutationFn">

/** Adds the item (a work id) to the patron's favourites. */
export const useAddFavourite = (
  options?: UseAddFavouriteOptions
): UseMutationResult<void, Error, string> => {
  const config = useServiceLayerConfig()
  const queryClient = useQueryClient()
  return useMutation({
    // Spread first: a consumer's onSuccess is called from ours below, and must
    // not replace it and skip the cache update.
    ...options,
    mutationFn: itemId => addFavourite(config, itemId),
    onSuccess: (data, itemId, onMutateResult, context) => {
      queryClient.setQueryData(isFavouriteQueryKey(itemId), true)
      options?.onSuccess?.(data, itemId, onMutateResult, context)
    },
  })
}
