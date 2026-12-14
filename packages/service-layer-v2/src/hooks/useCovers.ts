"use client"

import { type UseQueryOptions, type UseQueryResult, useQuery } from "@tanstack/react-query"

import { useServiceLayerConfig } from "../context/ServiceLayerContext"
import type { Covers } from "../entities/cover"
import { coversQuery } from "../queries/covers"
import type { coversQueryKey } from "../queries/covers"

type CoversQueryKey = ReturnType<typeof coversQueryKey>

type UseCoversOptions = Omit<
  UseQueryOptions<Covers, Error, Covers, CoversQueryKey>,
  "queryKey" | "queryFn"
>

/** The covers of these records by pid; a record without one is absent. */
export const useCovers = (
  pids: string[],
  options?: UseCoversOptions
): UseQueryResult<Covers, Error> => {
  const config = useServiceLayerConfig()
  return useQuery({ ...coversQuery(config, pids), ...options })
}
