import { queryOptions } from "@tanstack/react-query"

import { getDigitalReservationLimits } from "../digital-quotas"
import { digitalProviderOf } from "../internal/digitalProvider"
import type { DigitalProvider, ServiceLayerConfig } from "../types"
import { serviceLayerNamespace } from "./namespace"

// The provider comes last and is optional: left out, the key is the prefix
// of every provider's, which is what an invalidation wants.
export const digitalReservationLimitsQueryKey = (provider?: DigitalProvider) =>
  [serviceLayerNamespace, "digitalReservationLimits", ...(provider ? [provider] : [])] as const

export const digitalReservationLimitsQuery = (config: ServiceLayerConfig) =>
  queryOptions({
    queryKey: digitalReservationLimitsQueryKey(digitalProviderOf(config)),
    // Organization configuration changes a few times a year; gcTime follows
    // staleTime, or the entry is collected before it ever goes stale.
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60,
    queryFn: () => getDigitalReservationLimits(config),
  })
