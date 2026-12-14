import { queryOptions } from "@tanstack/react-query"

import { getDigitalLoanDecision } from "../digital-loan-decision"
import { digitalProviderOf } from "../internal/digitalProvider"
import type { DigitalProvider, ServiceLayerConfig } from "../types"
import { serviceLayerNamespace } from "./namespace"

// The provider comes last and is optional: left out, the key is the prefix
// of every provider's, which is what an invalidation wants.
export const digitalLoanDecisionQueryKey = (
  materialId: string | null,
  provider?: DigitalProvider
) =>
  [
    serviceLayerNamespace,
    "digitalLoanDecision",
    materialId,
    ...(provider ? [provider] : []),
  ] as const

export const digitalLoanDecisionQuery = (config: ServiceLayerConfig, materialId: string | null) =>
  queryOptions({
    queryKey: digitalLoanDecisionQueryKey(materialId, digitalProviderOf(config)),
    // The decision only shapes how a material is shown, so a failure must not
    // take the page down. Callers read a missing decision as unavailable.
    throwOnError: false,
    // The likeliest failure is a 404 for a material the provider does not
    // have, and that never resolves by asking again.
    retry: false,
    queryFn: () => {
      if (materialId === null) {
        // The hook disables itself without a material id; a direct caller of
        // the query options must not end up asking about "null".
        throw new Error("digitalLoanDecisionQuery cannot fetch without a material id")
      }
      return getDigitalLoanDecision(config, materialId)
    },
  })
