"use client"

import {
  type UseMutationOptions,
  type UseMutationResult,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"

import { useServiceLayerConfig } from "../context/ServiceLayerContext"
import { updatePatron } from "../patron"
import { patronQueryKey } from "../queries/patron"
import type { PatronChanges } from "../types"

type UseUpdatePatronOptions = Omit<UseMutationOptions<void, Error, PatronChanges>, "mutationFn">

export const useUpdatePatron = (
  options?: UseUpdatePatronOptions
): UseMutationResult<void, Error, PatronChanges> => {
  const config = useServiceLayerConfig()
  const queryClient = useQueryClient()
  return useMutation({
    ...options,
    mutationFn: changes => updatePatron(config, changes),
    onSuccess: (data, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({ queryKey: patronQueryKey() })
      options?.onSuccess?.(data, variables, onMutateResult, context)
    },
  })
}
