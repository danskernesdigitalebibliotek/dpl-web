"use client"

import type { UseQueryResult } from "@tanstack/react-query"

import {
  digitalLoanDecisionQuery,
  type digitalLoanDecisionQueryKey,
} from "../queries/digital-loan-decision"
import type { LoanDecision } from "../types"
import { type DigitalQueryOptions, isDecisionPatronScoped, useDigitalQuery } from "./internal"

/**
 * Whether the user can borrow a material from the library's provider.
 *
 * Patron-scoped on Biblio: the adapter answers 403 to a library token, so the
 * hook refuses to ask without a patron. Publizon answers a visitor too.
 */
export const useDigitalLoanDecision = (
  materialId: string | null,
  options?: DigitalQueryOptions<LoanDecision, ReturnType<typeof digitalLoanDecisionQueryKey>>
): UseQueryResult<LoanDecision, Error> =>
  useDigitalQuery({
    query: config => digitalLoanDecisionQuery(config, materialId),
    options,
    patronScoped: isDecisionPatronScoped,
    requires: Boolean(materialId),
  })
