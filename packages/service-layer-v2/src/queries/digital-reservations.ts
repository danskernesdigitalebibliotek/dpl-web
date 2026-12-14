import { queryOptions } from "@tanstack/react-query"

import { getDigitalReservations } from "../digital-reservations"
import { digitalProviderOf } from "../internal/digitalProvider"
import type { DigitalProvider, ServiceLayerConfig } from "../types"
import { serviceLayerNamespace } from "./namespace"

// The provider comes last and is optional: left out, the key is the prefix
// of every provider's, which is what an invalidation wants.
export const digitalReservationsQueryKey = (provider?: DigitalProvider) =>
  [serviceLayerNamespace, "digitalReservations", ...(provider ? [provider] : [])] as const

export const digitalReservationsQuery = (config: ServiceLayerConfig) =>
  queryOptions({
    queryKey: digitalReservationsQueryKey(digitalProviderOf(config)),
    queryFn: () => getDigitalReservations(config),
  })
