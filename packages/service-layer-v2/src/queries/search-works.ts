import { queryOptions } from "@tanstack/react-query"

import type { ServiceLayerConfig } from "../types"
import { searchWorks } from "../work"
import { serviceLayerNamespace } from "./namespace"

export const searchWorksQueryKey = (cql: string, offset: number, limit: number) =>
  [serviceLayerNamespace, "searchWorks", cql, offset, limit] as const

// The cache holds FBI's raw answer, not WorkSummaries: plain JSON survives
// being sent from server to browser, and useSearchWorks builds them in select.
export const searchWorksQuery = (
  config: ServiceLayerConfig,
  cql: string,
  offset: number,
  limit: number
) =>
  queryOptions({
    queryKey: searchWorksQueryKey(cql, offset, limit),
    queryFn: () => searchWorks(config, cql, offset, limit),
  })
