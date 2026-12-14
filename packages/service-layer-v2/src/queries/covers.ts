import { queryOptions } from "@tanstack/react-query"

import { getCovers } from "../covers"
import type { ServiceLayerConfig } from "../types"
import { serviceLayerNamespace } from "./namespace"

export const coversQueryKey = (pids: string[]) => [serviceLayerNamespace, "covers", pids] as const

export const coversQuery = (config: ServiceLayerConfig, pids: string[]) =>
  queryOptions({
    queryKey: coversQueryKey(pids),
    queryFn: () => getCovers(config, pids),
  })
