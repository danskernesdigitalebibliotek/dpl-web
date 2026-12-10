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
import type { LoanDecisionStatus, LoanProvider } from "../types"
import { openStringUnion } from "./biblio-schemas"
import type { SchemaAccepts } from "./contract"
import { DigitalLoan, LoanSchema } from "./digital-loan"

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
export class LoanDecision {
  readonly status: LoanDecisionStatus
  readonly loanProvider?: LoanProvider
  readonly unavailableReason?: string
  readonly lendingBlockReason?: string

  protected constructor(parsed: z.infer<typeof LoanDecisionSchema>) {
    this.status = parsed.status
    this.loanProvider = parsed.loan_provider
    this.unavailableReason = parsed.unavailable_reason
    this.lendingBlockReason = parsed.lending_block_reason
  }

  static createFromBiblioCanLoan(biblioResponse: unknown): LoanDecision {
    return new LoanDecision(parseOrThrowAdapterMessage(LoanDecisionSchema, biblioResponse))
  }
}

// The outcome of asking for a loan or a reservation: the decision, plus the
// loan when the request actually produced one.
export class LoanRequestResult extends LoanDecision {
  readonly loan: DigitalLoan | undefined

  private constructor(parsed: z.infer<typeof LoanRequestResultSchema>) {
    super(parsed)
    this.loan = parsed.loan ? DigitalLoan.createFromBiblioLoan(parsed.loan) : undefined
  }

  static createFromBiblioLoanRequest(biblioResponse: unknown): LoanRequestResult {
    return new LoanRequestResult(
      parseOrThrowAdapterMessage(LoanRequestResultSchema, biblioResponse)
    )
  }
}
