import { queryOptions } from "@tanstack/react-query"

import { getIsResident } from "../residency"
import type { ServiceLayerConfig } from "../types"
import { serviceLayerNamespace } from "./namespace"

// The cache holds the answer only, not the userinfo it came from.
export const isResidentQueryKey = (agencyId: string) =>
  [serviceLayerNamespace, "isResident", agencyId] as const

export const isResidentQuery = (config: ServiceLayerConfig, agencyId: string) =>
  queryOptions({
    queryKey: isResidentQueryKey(agencyId),
    queryFn: () => getIsResident(config, agencyId),
  })
