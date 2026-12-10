"use client"

import { type UseQueryOptions, type UseQueryResult, useQuery } from "@tanstack/react-query"

import { useServiceLayerConfig } from "../context/ServiceLayerContext"
import { proxiedUrlQuery } from "../queries/proxied-url"
import type { proxiedUrlQueryKey } from "../queries/proxied-url"

type ProxiedUrlQueryKey = ReturnType<typeof proxiedUrlQueryKey>

type UseProxiedUrlOptions = Omit<
  UseQueryOptions<string, Error, string, ProxiedUrlQueryKey>,
  "queryKey" | "queryFn"
>

/** The url to send the user to: through the library's proxy where it has one for it. */
export const useProxiedUrl = (
  url: string,
  options?: UseProxiedUrlOptions
): UseQueryResult<string, Error> => {
  const config = useServiceLayerConfig()
  return useQuery({ ...proxiedUrlQuery(config, url), ...options })
}
