import { queryOptions } from "@tanstack/react-query"

import { getRecommendedWorkIds, searchWorkIds } from "../related-works"
import type { ServiceLayerConfig } from "../types"
import { serviceLayerNamespace } from "./namespace"

export const recommendedWorkIdsQueryKey = (pid: string, limit: number) =>
  [serviceLayerNamespace, "recommendedWorkIds", pid, limit] as const

export const recommendedWorkIdsQuery = (config: ServiceLayerConfig, pid: string, limit: number) =>
  queryOptions({
    queryKey: recommendedWorkIdsQueryKey(pid, limit),
    queryFn: () => getRecommendedWorkIds(config, pid, limit),
  })

export const searchWorkIdsQueryKey = (cql: string, limit: number) =>
  [serviceLayerNamespace, "searchWorkIds", cql, limit] as const

export const searchWorkIdsQuery = (config: ServiceLayerConfig, cql: string, limit: number) =>
  queryOptions({
    queryKey: searchWorkIdsQueryKey(cql, limit),
    queryFn: () => searchWorkIds(config, cql, limit),
  })
