"use client"

import { type UseQueryOptions, type UseQueryResult, useQuery } from "@tanstack/react-query"

import { useServiceLayerConfig } from "../context/ServiceLayerContext"
import type { WorkId } from "../entities/work"
import { searchWorkIdsQuery } from "../queries/related-works"
import type { searchWorkIdsQueryKey } from "../queries/related-works"

type SearchWorkIdsQueryKey = ReturnType<typeof searchWorkIdsQueryKey>

type UseSearchWorkIdsOptions = Omit<
  UseQueryOptions<WorkId[], Error, WorkId[], SearchWorkIdsQueryKey>,
  "queryKey" | "queryFn"
>

/** The first works a CQL search of the library's catalogue finds. */
export const useSearchWorkIds = (
  cql: string,
  limit: number,
  options?: UseSearchWorkIdsOptions
): UseQueryResult<WorkId[], Error> => {
  const config = useServiceLayerConfig()
  return useQuery({ ...searchWorkIdsQuery(config, cql, limit), ...options })
}
