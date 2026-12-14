"use client"

import {
  type QueryKey,
  type UseMutationOptions,
  type UseMutationResult,
  type UseQueryOptions,
  type UseQueryResult,
  useMutation,
  useQuery,
} from "@tanstack/react-query"

import { useServiceLayerConfig } from "../context/ServiceLayerContext"
import { digitalProviderOf } from "../internal/digitalProvider"
import type { ServiceLayerConfig } from "../types"

export type DigitalQueryOptions<TData, TKey extends QueryKey> = Omit<
  UseQueryOptions<TData, Error, TData, TKey>,
  "queryKey" | "queryFn" | "enabled"
> & { enabled?: boolean }

// Whether the session may call patron-scoped digital endpoints (a patron or
// a Unilogin user — see canUseDigitalLoans on ServiceLayerConfig).
export const canUseDigitalLoans = (config: ServiceLayerConfig): boolean =>
  config.canUseDigitalLoans ?? config.isPatronAuthenticated ?? true

// Publizon answers what a material's loan decision is for a library token,
// so a visitor gets one too; Biblio's can-loan is patron-scoped.
export const isDecisionPatronScoped = (config: ServiceLayerConfig): boolean =>
  digitalProviderOf(config) === "biblio"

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
  // A function when it depends on the library's provider.
  patronScoped?: boolean | ((config: ServiceLayerConfig) => boolean)
  requires?: boolean
}): UseQueryResult<TData, Error> => {
  const config = useServiceLayerConfig()
  const { enabled = true, ...restOptions } = options ?? {}
  const isPatronScoped = typeof patronScoped === "function" ? patronScoped(config) : patronScoped
  return useQuery({
    ...query(config),
    ...restOptions,
    enabled: (!isPatronScoped || canUseDigitalLoans(config)) && enabled && requires,
  })
}

export type DigitalMutationOptions<TResult, TVariables = string> = Omit<
  UseMutationOptions<TResult, Error, TVariables>,
  "mutationFn"
>

// The shared shape of every digital mutation hook: the operations take the
// config plus their variables - a single id for most - so the hooks only
// differ in which operation they bind.
export const useDigitalMutation = <TResult, TVariables = string>(
  mutate: (config: ServiceLayerConfig, variables: TVariables) => Promise<TResult>,
  options?: DigitalMutationOptions<TResult, TVariables>
): UseMutationResult<TResult, Error, TVariables> => {
  const config = useServiceLayerConfig()
  return useMutation({
    mutationFn: variables => mutate(config, variables),
    ...options,
  })
}
