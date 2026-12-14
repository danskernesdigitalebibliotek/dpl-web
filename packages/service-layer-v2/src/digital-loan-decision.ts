import { createBiblioClient } from "../biblio/src"
import { createPublizonClient } from "../publizon/src"
import { isMaterialAvailable } from "./entities/loan-decision"
import { digitalProviderOf } from "./internal/digitalProvider"
import { resolveBiblioConfig } from "./internal/resolveBiblioConfig"
import { resolvePublizonConfig } from "./internal/resolvePublizonConfig"
import type { LoanDecision, LoanDecisionStatus, ServiceLayerConfig } from "./types"

// Whether the user can borrow a material right now. The answer covers both the
// material (is it available?) and the user (quota, lending blocks), so callers
// must pick the part they care about - see LoanDecision.available. Asked of the
// library's provider.
export async function getDigitalLoanDecision(
  config: ServiceLayerConfig,
  materialId: string
): Promise<LoanDecision> {
  const provider = digitalProviderOf(config)
  try {
    return provider === "publizon"
      ? await createPublizonClient(resolvePublizonConfig(config)).getLoanDecision(materialId)
      : await createBiblioClient(resolveBiblioConfig(config)).getLoanDecision(materialId)
  } catch (error) {
    // Said out loud, because the page only shows a failed decision as an
    // unavailable material - see digitalLoanDecisionQuery.
    console.error(`${provider === "publizon" ? "Publizon" : "Biblio"} loan decision failed`, error)
    throw error
  }
}

// Lives with LoanDecision, whose Biblio `available` it computes.
export { isMaterialAvailable }

/**
 * Whether the user can borrow the material right now - the loan button's
 * answer, so a spent quota counts as "no", as with Publizon's status 0.
 */
export const isMaterialLoanable = (status: LoanDecisionStatus): boolean => status === "loanable"

/**
 * Whether the user can join the queue for the material.
 *
 * A wish is a queue entry like a reservation, placed through the same request:
 * it only differs in waiting for a copy to appear rather than for one the
 * library already holds.
 */
export const isMaterialReservable = (status: LoanDecisionStatus): boolean =>
  status === "reservable" || status === "wishable"

/**
 * Whether the adapter acted on a loan or reservation request.
 *
 * `POST /v1/loans` and `POST /v1/reservations` answer 200/201 with a decision
 * rather than an HTTP error when they refuse, so the status is the only thing
 * separating "you are queued" from "your quota is spent". Only the statuses
 * that mean the request could be fulfilled count as granted.
 */
export const isRequestGranted = (status: LoanDecisionStatus): boolean =>
  isMaterialLoanable(status) || isMaterialReservable(status)
