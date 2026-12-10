import { queryOptions } from "@tanstack/react-query"

import { getHoldings } from "../holdings"
import type { ServiceLayerConfig } from "../types"
import { serviceLayerNamespace } from "./namespace"

export const holdingsQueryKey = (recordIds: string[], excludeBranchIds: string[] = []) =>
  [serviceLayerNamespace, "holdings", recordIds, excludeBranchIds] as const

export const holdingsQuery = (
  config: ServiceLayerConfig,
  recordIds: string[],
  excludeBranchIds: string[] = []
) =>
  queryOptions({
    queryKey: holdingsQueryKey(recordIds, excludeBranchIds),
    queryFn: () => getHoldings(config, recordIds, excludeBranchIds),
  })
