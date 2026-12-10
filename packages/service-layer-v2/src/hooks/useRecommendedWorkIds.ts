"use client"

import { type UseQueryOptions, type UseQueryResult, useQuery } from "@tanstack/react-query"

import { useServiceLayerConfig } from "../context/ServiceLayerContext"
import type { WorkId } from "../entities/work"
import { recommendedWorkIdsQuery } from "../queries/related-works"
import type { recommendedWorkIdsQueryKey } from "../queries/related-works"

type RecommendedWorkIdsQueryKey = ReturnType<typeof recommendedWorkIdsQueryKey>

type UseRecommendedWorkIdsOptions = Omit<
  UseQueryOptions<WorkId[], Error, WorkId[], RecommendedWorkIdsQueryKey>,
  "queryKey" | "queryFn"
>

/** Works FBI recommends from this record, best first. */
export const useRecommendedWorkIds = (
  pid: string,
  limit: number,
  options?: UseRecommendedWorkIdsOptions
): UseQueryResult<WorkId[], Error> => {
  const config = useServiceLayerConfig()
  return useQuery({ ...recommendedWorkIdsQuery(config, pid, limit), ...options })
}
