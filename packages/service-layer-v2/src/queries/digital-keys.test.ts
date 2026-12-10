import { describe, expect, it } from "vitest"

import { isDecisionPatronScoped } from "../hooks/internal"
import type { ServiceLayerConfig } from "../types"
import { digitalLoanDecisionQuery, digitalLoanDecisionQueryKey } from "./digital-loan-decision"
import { digitalLoansQuery, digitalLoansQueryKey } from "./digital-loans"

const configFor = (provider?: "biblio" | "publizon"): ServiceLayerConfig => ({
  getBaseUrl: () => "https://example",
  getAuthHeader: () => "Bearer abc",
  ...(provider ? { getDigitalProvider: () => provider } : {}),
})

describe("provider-dependent query keys", () => {
  it("keep each provider's answer apart", () => {
    expect(digitalLoanDecisionQuery(configFor("publizon"), "978").queryKey).not.toEqual(
      digitalLoanDecisionQuery(configFor("biblio"), "978").queryKey
    )
  })

  // So a read-back after a loan reaches whichever provider acted.
  it("are reached by the key without a provider", () => {
    const keyed = digitalLoansQuery(configFor("publizon")).queryKey
    expect(keyed.slice(0, digitalLoansQueryKey().length)).toEqual(digitalLoansQueryKey())

    const decision = digitalLoanDecisionQuery(configFor("publizon"), "978").queryKey
    expect(decision.slice(0, 3)).toEqual(digitalLoanDecisionQueryKey("978"))
  })

  it("default to Biblio when the host names no provider", () => {
    expect(digitalLoansQuery(configFor()).queryKey).toEqual(digitalLoansQueryKey("biblio"))
  })
})

describe("isDecisionPatronScoped", () => {
  it("asks Biblio's decision only for a patron and Publizon's for anyone", () => {
    expect(isDecisionPatronScoped(configFor("biblio"))).toBe(true)
    expect(isDecisionPatronScoped(configFor("publizon"))).toBe(false)
  })
})
