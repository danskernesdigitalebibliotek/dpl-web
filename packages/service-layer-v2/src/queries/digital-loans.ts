import { queryOptions } from "@tanstack/react-query"

import { getDigitalLoans, getDigitalMaterialHolding } from "../digital-loans"
import { digitalProviderOf } from "../internal/digitalProvider"
import type { DigitalProvider, ServiceLayerConfig } from "../types"
import { serviceLayerNamespace } from "./namespace"

// The provider comes last and is optional: left out, the key is the prefix
// of every provider's, which is what an invalidation wants.
export const digitalLoansQueryKey = (provider?: DigitalProvider) =>
  [serviceLayerNamespace, "digitalLoans", ...(provider ? [provider] : [])] as const

// Keyed by the library's provider because that decides which providers are
// read - see holdingProvidersOf.
export const digitalLoansQuery = (config: ServiceLayerConfig) =>
  queryOptions({
    queryKey: digitalLoansQueryKey(digitalProviderOf(config)),
    queryFn: () => getDigitalLoans(config),
  })

/**
 * Keyed under the loans key, so the one invalidation a new loan or
 * reservation triggers reaches both this and the list.
 */
export const digitalMaterialHoldingQueryKey = (
  materialId: string | null,
  provider?: DigitalProvider
) =>
  [
    serviceLayerNamespace,
    "digitalLoans",
    "material",
    materialId,
    ...(provider ? [provider] : []),
  ] as const

export const digitalMaterialHoldingQuery = (
  config: ServiceLayerConfig,
  materialId: string | null
) =>
  queryOptions({
    queryKey: digitalMaterialHoldingQueryKey(materialId, digitalProviderOf(config)),
    queryFn: () => {
      if (materialId === null) {
        // The hook disables itself without a material id; a direct caller of
        // the query options must not end up asking about "null".
        throw new Error("digitalMaterialHoldingQuery cannot fetch without a material id")
      }
      return getDigitalMaterialHolding(config, materialId)
    },
  })
