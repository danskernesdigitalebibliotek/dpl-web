import { queryOptions } from "@tanstack/react-query"

import type { ServiceLayerConfig } from "../types"
import { getWork } from "../work"
import { serviceLayerNamespace } from "./namespace"

export const workQueryKey = (workId: string) => [serviceLayerNamespace, "work", workId] as const

// The cache holds FBI's raw answer, not a Work: plain JSON survives being sent
// from server to browser, and useWork builds the Work from it in select.
export const workQuery = (config: ServiceLayerConfig, workId: string) =>
  queryOptions({
    queryKey: workQueryKey(workId),
    queryFn: () => getWork(config, workId),
  })
