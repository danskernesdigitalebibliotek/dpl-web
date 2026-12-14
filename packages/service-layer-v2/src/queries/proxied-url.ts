import { queryOptions } from "@tanstack/react-query"

import { getProxiedUrl } from "../proxied-url"
import type { ServiceLayerConfig } from "../types"
import { serviceLayerNamespace } from "./namespace"

export const proxiedUrlQueryKey = (url: string) =>
  [serviceLayerNamespace, "proxiedUrl", url] as const

export const proxiedUrlQuery = (config: ServiceLayerConfig, url: string) =>
  queryOptions({
    queryKey: proxiedUrlQueryKey(url),
    queryFn: () => getProxiedUrl(config, url),
  })
