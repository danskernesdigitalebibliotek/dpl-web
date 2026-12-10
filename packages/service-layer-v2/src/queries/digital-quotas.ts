import { queryOptions } from "@tanstack/react-query"

import { getDigitalLoanQuotas } from "../digital-quotas"
import { digitalProviderOf } from "../internal/digitalProvider"
import type { DigitalProvider, ServiceLayerConfig } from "../types"
import { serviceLayerNamespace } from "./namespace"

// The provider comes last and is optional: left out, the key is the prefix
// of every provider's, which is what an invalidation wants.
export const digitalLoanQuotasQueryKey = (provider?: DigitalProvider) =>
  [serviceLayerNamespace, "digitalLoanQuotas", ...(provider ? [provider] : [])] as const

export const digitalLoanQuotasQuery = (config: ServiceLayerConfig) =>
  queryOptions({
    queryKey: digitalLoanQuotasQueryKey(digitalProviderOf(config)),
    queryFn: () => getDigitalLoanQuotas(config),
  })
