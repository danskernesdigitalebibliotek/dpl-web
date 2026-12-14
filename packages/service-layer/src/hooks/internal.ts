"use client"

import {
  type QueryClient,
  type QueryKey,
  type UseMutationOptions,
  type UseMutationResult,
  type UseQueryOptions,
  type UseQueryResult,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { useServiceLayerConfig } from "../context/ServiceLayerContext"
import type { ServiceLayerConfig } from "../types"

export type DigitalQueryOptions<TData, TKey extends QueryKey> = Omit<
  UseQueryOptions<TData, Error, TData, TKey>,
  "queryKey" | "queryFn" | "enabled"
> & { enabled?: boolean }

// Whether the session may call patron-scoped digital endpoints (a patron or
// a Unilogin user — see canUseDigitalLoans on ServiceLayerConfig).
export const canUseDigitalLoans = (config: ServiceLayerConfig): boolean =>
  config.canUseDigitalLoans ?? config.isPatronAuthenticated ?? true

// Whether the session may read and change the favorites (see canUseFavorites
// on ServiceLayerConfig).
export const canUseFavorites = (config: ServiceLayerConfig): boolean =>
  config.canUseFavorites ?? config.isPatronAuthenticated ?? true

// Shared mechanics of every digital query hook. Patron-scoped queries never
// fire without a borrowing session, whatever the consumer's `enabled` says,
// and a query that `requires` an input it lacks stays off the wire.
//
// Each hook keeps its own file on purpose: hooks are where aggregation across
// lending providers would live, so only the shared mechanics belong here.
export const useDigitalQuery = <TData, TKey extends QueryKey>({
  query,
  options,
  patronScoped = true,
  requires = true,
}: {
  query: (config: ServiceLayerConfig) => UseQueryOptions<TData, Error, TData, TKey>
  options?: DigitalQueryOptions<TData, TKey>
  patronScoped?: boolean
  requires?: boolean
}): UseQueryResult<TData, Error> => {
  const config = useServiceLayerConfig()
  const { enabled = true, ...restOptions } = options ?? {}
  return useQuery({
    ...query(config),
    ...restOptions,
    enabled: (!patronScoped || canUseDigitalLoans(config)) && enabled && requires,
  })
}

export type IdMutationOptions<TResult> = Omit<
  UseMutationOptions<TResult, Error, string>,
  "mutationFn"
>

// The shared shape of every mutation hook on one id: the adapter operations all
// take the config plus a single id, so the hooks only differ in which
// operation they bind. The queries under `invalidates` are refetched after a
// success, before the caller's own onSuccess runs.
export const useIdMutation = <TResult>(
  mutate: (config: ServiceLayerConfig, id: string) => Promise<TResult>,
  options?: IdMutationOptions<TResult>,
  invalidates?: QueryKey
): UseMutationResult<TResult, Error, string> => {
  const config = useServiceLayerConfig()
  const queryClient = useQueryClient()
  return useMutation(idMutationOptions(config, queryClient, mutate, options, invalidates))
}

// The options useIdMutation hands to react-query. The mutation settles once the
// refetch is done and the caller's onSuccess has finished, a promise from it
// included.
export const idMutationOptions = <TResult>(
  config: ServiceLayerConfig,
  queryClient: QueryClient,
  mutate: (config: ServiceLayerConfig, id: string) => Promise<TResult>,
  options?: IdMutationOptions<TResult>,
  invalidates?: QueryKey
): UseMutationOptions<TResult, Error, string> => {
  const { onSuccess, ...restOptions } = options ?? {}
  return {
    ...restOptions,
    mutationFn: id => mutate(config, id),
    onSuccess: async (data, variables, onMutateResult, context) => {
      if (invalidates) {
        await queryClient.invalidateQueries({ queryKey: invalidates })
      }
      return onSuccess?.(data, variables, onMutateResult, context)
    },
  }
}
