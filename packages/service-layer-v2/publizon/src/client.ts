import { DigitalLoan } from "../../src/entities/digital-loan"
import { DigitalLoanQuota } from "../../src/entities/digital-loan-quota/digital-loan-quota"
import { DigitalRequestFailed } from "../../src/entities/digital-request-failed"
import { DigitalReservation } from "../../src/entities/digital-reservation"
import { DigitalReservationLimits } from "../../src/entities/digital-reservation-limits"
import {
  type DigitalRequestResult,
  LoanDecision,
  LoanRequestResult,
} from "../../src/entities/loan-decision"
import type { ReservationContact } from "../../src/types"
import {
  getGetV1LibraryProfileUrl,
  getGetV1LoanstatusIdentifierUrl,
  getGetV1ProductsIdentifierUrl,
  getGetV1UserLoansUrl,
  getGetV1UserReservationsUrl,
  getPostV1UserLoansIdentifierUrl,
  getPostV1UserReservationsIdentifierUrl,
} from "./generated/publizon"
import type { PublizonConfig } from "./types"

type RequestOptions = {
  method: "GET" | "POST"
  path: string
  body?: unknown
}

// A non-2xx answer. Publizon explains a refusal in an ApiResult body, which
// the request functions turn into a DigitalRequestFailed.
class PublizonHttpError extends Error {
  constructor(
    message: string,
    readonly body: unknown
  ) {
    super(message)
  }
}

// The Publizon calls the material page makes. The adapter adds the library's
// client id, licence key and the patron's card number from the token, so
// the headers the contract lists are not sent.
export function createPublizonClient(config: PublizonConfig) {
  const request = async ({ method, path, body }: RequestOptions): Promise<unknown> => {
    const authHeader = await config.getAuthHeader()
    const response = await fetch(`${config.baseUrl}${path}`, {
      method,
      headers: {
        authorization: authHeader,
        ...(body !== undefined ? { "content-type": "application/json" } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    })

    if (!response.ok) {
      const errorBody = await response.json().catch(() => undefined)
      throw new PublizonHttpError(
        `Publizon ${method} ${path} failed: ${response.status} ${response.statusText}`,
        errorBody
      )
    }
    return (await response.json()) as unknown
  }

  // A refusal becomes a result the caller can show; anything else fails.
  const requestOrRefusal = async (
    options: RequestOptions,
    answer: (response: unknown) => LoanRequestResult
  ): Promise<DigitalRequestResult> => {
    try {
      return answer(await request(options))
    } catch (error) {
      if (error instanceof PublizonHttpError) {
        return DigitalRequestFailed.createFromPublizonError(error.body, error)
      }
      throw error
    }
  }

  // An answer the page has always done without when Publizon fails to give
  // it: undefined, and said out loud.
  const requestOrNothing = (options: RequestOptions): Promise<unknown> =>
    request(options).catch((error: unknown) => {
      console.error(`Publizon ${options.method} ${options.path} failed`, error)
      return undefined
    })

  // The generated helpers do not encode path parameters.
  const id = (identifier: string) => encodeURIComponent(identifier)

  return {
    getLoans: async (): Promise<DigitalLoan[]> =>
      DigitalLoan.createFromPublizonLoans(
        await request({ method: "GET", path: getGetV1UserLoansUrl() })
      ),

    getReservations: async (): Promise<DigitalReservation[]> =>
      DigitalReservation.createFromPublizonReservations(
        await request({ method: "GET", path: getGetV1UserReservationsUrl() })
      ),

    // Answers for a library token too, so it needs no patron. Both are asked,
    // as the page always has: the label reads the product, the buttons the
    // loan status. A failed answer is left out rather than failing the
    // decision - see LoanDecision.createFromPublizon.
    getLoanDecision: async (identifier: string): Promise<LoanDecision> => {
      const [product, loanStatus] = await Promise.all([
        requestOrNothing({ method: "GET", path: getGetV1ProductsIdentifierUrl(id(identifier)) }),
        requestOrNothing({
          method: "GET",
          path: getGetV1LoanstatusIdentifierUrl(id(identifier)),
        }),
      ])
      return LoanDecision.createFromPublizon({ product, loanStatus })
    },

    createLoan: (identifier: string): Promise<DigitalRequestResult> =>
      requestOrRefusal(
        { method: "POST", path: getPostV1UserLoansIdentifierUrl(id(identifier)) },
        response => LoanRequestResult.createFromPublizonLoan(identifier, response)
      ),

    // Publizon notifies the patron when the reservation can be redeemed.
    createReservation: (
      identifier: string,
      contact: ReservationContact
    ): Promise<DigitalRequestResult> =>
      requestOrRefusal(
        {
          method: "POST",
          path: getPostV1UserReservationsIdentifierUrl(id(identifier)),
          body: contact,
        },
        LoanRequestResult.createFromPublizonReservation
      ),

    // The library's ceilings and the patron's loan counts, from two answers.
    // Without the ceilings there is nothing to show; without the loans the
    // page has always shown the patron as having none.
    getLoanQuota: async (): Promise<DigitalLoanQuota> => {
      const [profile, loans] = await Promise.all([
        request({ method: "GET", path: getGetV1LibraryProfileUrl() }),
        requestOrNothing({ method: "GET", path: getGetV1UserLoansUrl() }),
      ])
      return DigitalLoanQuota.createFromPublizon(profile, loans)
    },

    getReservationLimits: async (): Promise<DigitalReservationLimits> =>
      DigitalReservationLimits.createFromPublizonLibraryProfile(
        await request({ method: "GET", path: getGetV1LibraryProfileUrl() })
      ),
  }
}
