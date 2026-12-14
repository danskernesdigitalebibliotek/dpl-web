import { createBiblioClient } from "../biblio/src"
import { createPublizonClient } from "../publizon/src"
import { withCatalogueDetails, withCatalogueDetailsForRequest } from "./catalogue"
import { digitalProviderOf, readHoldings } from "./internal/digitalProvider"
import { resolveBiblioConfig } from "./internal/resolveBiblioConfig"
import { resolvePublizonConfig } from "./internal/resolvePublizonConfig"
import type { DigitalLoan, DigitalRequestResult, LoanProvider, ServiceLayerConfig } from "./types"

// The patron's active loans with every provider they may hold one with - see
// readHoldings. The cursor is Biblio's, carried through untouched: nothing
// pages through loans yet, and Publizon does not page.
async function readLoans(
  config: ServiceLayerConfig
): Promise<{ loans: DigitalLoan[]; nextCursor?: string }> {
  let nextCursor: string | undefined
  const loans = await readHoldings(config, {
    biblio: async () => {
      const page = await createBiblioClient(resolveBiblioConfig(config)).getLoans()
      nextCursor = page.nextCursor
      return page.loans
    },
    publizon: () => createPublizonClient(resolvePublizonConfig(config)).getLoans(),
  })
  return { loans, nextCursor }
}

export async function getDigitalLoans(
  config: ServiceLayerConfig
): Promise<{ loans: DigitalLoan[]; nextCursor?: string }> {
  const { loans, nextCursor } = await readLoans(config)

  // A material id is the ISBN-13 the provider lends the material under, the
  // same key its metadata route takes.
  const described = await withCatalogueDetails(config, loans, loan => loan.materialId)

  return { loans: described, nextCursor }
}

/**
 * The loan the patron already holds on this material, if any.
 *
 * Deliberately not `getDigitalLoans().find(...)`: the caller is looking at the
 * material and needs the loan's id and its existence, not its description, so
 * the catalogue is not searched. Correcting a title here would put a second,
 * sequential round trip in front of the borrow button on every material page.
 * See ADR-004.
 *
 * Null rather than undefined for "no such loan": react-query rejects a query
 * that resolves to undefined, and this is a query function.
 */
export async function getDigitalMaterialHolding(
  config: ServiceLayerConfig,
  materialId: string
): Promise<DigitalLoan | null> {
  const { loans } = await readLoans(config)

  return loans.find(loan => loan.materialId === materialId) ?? null
}

// Create a digital loan with the library's provider. Biblio can accept the
// request without creating a loan - an exceeded quota, say - and Publizon
// refuses with a failed result, so callers must check `failed` and `loan`.
export async function createDigitalLoan(
  config: ServiceLayerConfig,
  materialId: string
): Promise<DigitalRequestResult> {
  const request: Promise<DigitalRequestResult> =
    digitalProviderOf(config) === "publizon"
      ? createPublizonClient(resolvePublizonConfig(config)).createLoan(materialId)
      : createBiblioClient(resolveBiblioConfig(config)).createLoan(materialId)
  return withCatalogueDetailsForRequest(config, request, materialId)
}

/**
 * Whether a loan under this licence costs the patron nothing - what lets the
 * UI promise the material is included. Only "selection" qualifies; "free" is
 * deliberately left out until the first title shows up on it - see
 * LoanProvider for what each licence means. Cost-free is not unlimited: a
 * separate concurrent cap still answers "concurrent_limit_exceeded".
 */
export const isCostFreeLoan = (loanProvider: LoanProvider | undefined): boolean =>
  loanProvider === "selection"
