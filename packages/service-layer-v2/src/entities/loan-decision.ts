import { z } from "zod"

import type {
  CanLoanApiResponse,
  CreateLoanApiResponse,
  CreateReservationApiResponse,
} from "../../biblio/src/generated/model"
import {
  LoanProvider as BiblioLoanProvider,
  CanLoanResponseType,
} from "../../biblio/src/generated/model"
import type {
  LoanStatusResult as PublizonLoanStatusResult,
  ProductResult as PublizonProductResult,
} from "../../publizon/src/generated/model"
import type { LoanDecisionStatus, LoanProvider } from "../types"
import { openStringUnion } from "./biblio-schemas"
import type { SchemaAccepts } from "./contract"
import { DigitalLoan, LoanSchema } from "./digital-loan"
import type { DigitalRequestFailed } from "./digital-request-failed"
import { ApiResultSchema } from "./publizon-schemas"

const LoanDecisionSchema = z.object({
  status: openStringUnion("status", Object.values(CanLoanResponseType)),
  // Optional by contract: "the provider selected for the attempted loan, when
  // available" - absent when no provider could be picked at all.
  loan_provider: openStringUnion("loan_provider", Object.values(BiblioLoanProvider)).optional(),
  unavailable_reason: z.string().optional(),
  lending_block_reason: z.string().optional(),
})

// Asking for a loan or a reservation is answered with the same decision as
// asking whether one is possible, plus the created loan when the request
// produced one.
const LoanRequestResultSchema = LoanDecisionSchema.extend({
  loan: LoanSchema.optional(),
})

type _CanLoanContract = SchemaAccepts<typeof LoanDecisionSchema, CanLoanApiResponse>
type _CreateLoanContract = SchemaAccepts<typeof LoanRequestResultSchema, CreateLoanApiResponse>
type _CreateReservationContract = SchemaAccepts<
  typeof LoanRequestResultSchema,
  CreateReservationApiResponse
>

const PublizonProductSchema = ApiResultSchema.extend({
  product: z.object({ costFree: z.boolean().optional() }).optional(),
})

const PublizonLoanStatusSchema = ApiResultSchema.extend({
  loanStatus: z.number().optional(),
})

type _PublizonProductContract = SchemaAccepts<typeof PublizonProductSchema, PublizonProductResult>
type _PublizonLoanStatusContract = SchemaAccepts<
  typeof PublizonLoanStatusSchema,
  PublizonLoanStatusResult
>

/**
 * Whether the MATERIAL itself can be borrowed right now.
 *
 * Statuses that describe the user rather than the material - an exhausted
 * quota, blocked lending, missing credentials - leave the material itself
 * available. This mirrors Publizon, where status 0 ("not loanable, max loans
 * reached") is also counted as available.
 */
export const isMaterialAvailable = (status: LoanDecisionStatus): boolean => {
  switch (status) {
    case "loanable":
    case "monthly_limit_exceeded":
    case "concurrent_limit_exceeded":
    case "no_valid_credentials":
    case "lending_blocked":
      return true
    // "reservable" is equivalent to Publizon's status 5 (reservation queue).
    // A status this package does not know is not promised as available.
    default:
      return false
  }
}

// Publizon's loan statuses with a documented meaning for a new loan: 3 is a
// reservation that has become redeemable, which Publizon redeems by lending
// (it has no offer to accept), 4 is loanable and 5 reservable. Every other
// status - "max loans reached", already loaned or reserved, and the
// undocumented ones - only says the patron cannot take it now.
const PUBLIZON_QUEUE = 5
const PUBLIZON_LOAN_STATUSES: Record<number, LoanDecisionStatus> = {
  3: "loanable",
  4: "loanable",
  [PUBLIZON_QUEUE]: "reservable",
}

// The contract lets a 2xx body be the adapter's error envelope instead of the
// answer. Prefer its human-readable message over a zod error that hides it.
const ApiErrorSchema = z.object({ message: z.string() })

function parseOrThrowAdapterMessage<T extends z.ZodTypeAny>(
  schema: T,
  biblioResponse: unknown
): z.infer<T> {
  const parsed = schema.safeParse(biblioResponse)
  if (parsed.success) {
    return parsed.data
  }
  const error = ApiErrorSchema.safeParse(biblioResponse)
  if (error.success) {
    throw new Error(`Biblio adapter error: ${error.data.message}`)
  }
  throw parsed.error
}

// Whether a loan can be made right now, and if not, why. Covers both the
// material and the patron (quota, lending blocks) - see isMaterialAvailable.
// The adapter answers a refused loan/reservation request with this same
// decision rather than an HTTP error; LoanRequestResult adds the loan.
type LoanDecisionFields = Pick<
  LoanDecision,
  "status" | "available" | "loanProvider" | "unavailableReason" | "lendingBlockReason"
>

const fieldsFromBiblio = (parsed: z.infer<typeof LoanDecisionSchema>): LoanDecisionFields => ({
  status: parsed.status,
  available: isMaterialAvailable(parsed.status),
  loanProvider: parsed.loan_provider,
  unavailableReason: parsed.unavailable_reason,
  lendingBlockReason: parsed.lending_block_reason,
})

export class LoanDecision {
  readonly status: LoanDecisionStatus
  // Whether the MATERIAL is shown as available - the availability label's
  // answer, by each provider's own rule. Biblio's follows from the status (see
  // isMaterialAvailable); Publizon's does not - see createFromPublizon.
  readonly available: boolean
  readonly loanProvider?: LoanProvider
  readonly unavailableReason?: string
  readonly lendingBlockReason?: string

  protected constructor(fields: LoanDecisionFields) {
    this.status = fields.status
    this.available = fields.available
    this.loanProvider = fields.loanProvider
    this.unavailableReason = fields.unavailableReason
    this.lendingBlockReason = fields.lendingBlockReason
  }

  static createFromBiblioCanLoan(biblioResponse: unknown): LoanDecision {
    return new LoanDecision(
      fieldsFromBiblio(parseOrThrowAdapterMessage(LoanDecisionSchema, biblioResponse))
    )
  }

  /**
   * Publizon's decision from its two answers - `undefined` for one that
   * failed. The material page asks them for different things, and each keeps
   * its rule:
   *
   * - `status` (the buttons) comes from the loan status alone, cost-free or
   *   not - see PUBLIZON_LOAN_STATUSES. Without one nothing is offered.
   * - `available` (the label) is only false for a product known not to be
   *   cost-free whose loan status is 5. Any failed answer leaves it available.
   * - A cost-free product is lent under the licence isCostFreeLoan calls
   *   included.
   */
  static createFromPublizon(answers: { product?: unknown; loanStatus?: unknown }): LoanDecision {
    const product =
      answers.product === undefined
        ? undefined
        : PublizonProductSchema.parse(answers.product).product
    const loanStatus =
      answers.loanStatus === undefined
        ? undefined
        : PublizonLoanStatusSchema.parse(answers.loanStatus).loanStatus

    return new LoanDecision({
      // "unavailable" is the one existing status that is neither loanable nor
      // reservable without blaming a quota or a block.
      status: (loanStatus !== undefined && PUBLIZON_LOAN_STATUSES[loanStatus]) || "unavailable",
      // The label only asks the loan status of a product it knows is not
      // cost-free, and only status 5 (a queue) counts as unavailable.
      available: !(product?.costFree === false && loanStatus === PUBLIZON_QUEUE),
      ...(product?.costFree ? { loanProvider: "selection" } : {}),
    })
  }
}

// The outcome of asking for a loan or a reservation: the decision, plus the
// loan when the request actually produced one.
export class LoanRequestResult extends LoanDecision {
  // Tells this apart from DigitalRequestFailed. Answered is not granted: Biblio
  // refuses with a decision - see isRequestGranted.
  readonly failed = false as const
  readonly loan: DigitalLoan | undefined

  private constructor(fields: LoanDecisionFields, loan: DigitalLoan | undefined) {
    super(fields)
    this.loan = loan
  }

  static createFromBiblioLoanRequest(biblioResponse: unknown): LoanRequestResult {
    const parsed = parseOrThrowAdapterMessage(LoanRequestResultSchema, biblioResponse)
    return new LoanRequestResult(
      fieldsFromBiblio(parsed),
      parsed.loan ? DigitalLoan.createFromBiblioLoan(parsed.loan) : undefined
    )
  }

  // Publizon answers a granted loan with the loan; a refusal is an HTTP error
  // - see DigitalRequestFailed.
  static createFromPublizonLoan(materialId: string, publizonResponse: unknown): LoanRequestResult {
    return new LoanRequestResult(
      { status: "loanable", available: true },
      DigitalLoan.createFromPublizonCreatedLoan(materialId, publizonResponse)
    )
  }

  static createFromPublizonReservation(publizonResponse: unknown): LoanRequestResult {
    ApiResultSchema.parse(publizonResponse)
    return new LoanRequestResult({ status: "reservable", available: false }, undefined)
  }
}

// What asking for a loan or a reservation comes back as. Only Publizon fails
// with a result; Biblio's HTTP errors reject.
export type DigitalRequestResult = LoanRequestResult | DigitalRequestFailed
