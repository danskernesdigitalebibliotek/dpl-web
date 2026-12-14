import { z } from "zod"

import type {
  AcceptReservationOfferApiResponse,
  DeleteReservationApiResponse,
  GetReservationsApiResponse,
} from "../../biblio/src/generated/model"
import type { ReservationListResult as PublizonReservationListResult } from "../../publizon/src/generated/model"
import type { DigitalProvider, MaterialType } from "../types"
import { MaterialTypeSchema } from "./biblio-schemas"
import type { SchemaAccepts } from "./contract"
import { ApiResultSchema, required } from "./publizon-schemas"

const ReservationSchema = z.object({
  id: z.string(),
  material_id: z.string(),
  material_type: MaterialTypeSchema,
  timestamp: z.string(),
  loan_date: z.string(),
  offer_id: z.string().optional(),
  offer_expires_at: z.string().optional(),
})

const GetReservationsResponseSchema = z.object({
  reservations: z.array(ReservationSchema),
  pagination: z.object({
    cursor: z.string().optional(),
  }),
})

const DeleteReservationResponseSchema = z.object({
  success: z.boolean(),
})

const AcceptReservationOfferResponseSchema = z.object({
  success: z.boolean(),
  loan_id: z.string().optional(),
})

type _GetReservationsContract = SchemaAccepts<
  typeof GetReservationsResponseSchema,
  GetReservationsApiResponse
>
type _DeleteReservationContract = SchemaAccepts<
  typeof DeleteReservationResponseSchema,
  DeleteReservationApiResponse
>
type _AcceptReservationOfferContract = SchemaAccepts<
  typeof AcceptReservationOfferResponseSchema,
  AcceptReservationOfferApiResponse
>

const PublizonReservationListSchema = ApiResultSchema.extend({
  reservations: z
    .array(
      z.object({
        identifier: z.string().nullish(),
        createdDateUtc: z.string().optional(),
        status: z.number().optional(),
        expectedRedeemDateUtc: z.string().nullish(),
      })
    )
    .nullish(),
})

type _PublizonReservationListContract = SchemaAccepts<
  typeof PublizonReservationListSchema,
  PublizonReservationListResult
>

// Publizon's reservation status for a patron still in the queue. Its list also
// holds redeemable (2), redeemed, cancelled and expired ones.
const PUBLIZON_QUEUED = 1

type DigitalReservationFields = { [K in keyof DigitalReservation]: DigitalReservation[K] }

export class DigitalReservation {
  // Who holds it - see DigitalLoan.provider.
  readonly provider: DigitalProvider
  // What cancelling takes: Biblio's own reservation id, Publizon's material
  // identifier.
  readonly id: string
  readonly materialId: string
  // Null when the provider does not say: Publizon's reservations name no type.
  readonly materialType: MaterialType | null
  readonly createdDate: string
  // Date where the reservation is expected to be converted to a loan at the
  // latest. Null when Publizon has no estimate.
  readonly expectedLoanDate: string | null
  // Set when the reservation has been offered to the user and can be
  // accepted (redeemed) as a loan. Biblio only.
  readonly offerId?: string
  readonly offerExpiresAt?: string

  private constructor(fields: DigitalReservationFields) {
    this.provider = fields.provider
    this.id = fields.id
    this.materialId = fields.materialId
    this.materialType = fields.materialType
    this.createdDate = fields.createdDate
    this.expectedLoanDate = fields.expectedLoanDate
    this.offerId = fields.offerId
    this.offerExpiresAt = fields.offerExpiresAt
  }

  private static createFromBiblioReservation(
    reservation: z.infer<typeof ReservationSchema>
  ): DigitalReservation {
    return new DigitalReservation({
      provider: "biblio",
      id: reservation.id,
      materialId: reservation.material_id,
      materialType: reservation.material_type,
      createdDate: reservation.timestamp,
      expectedLoanDate: reservation.loan_date,
      offerId: reservation.offer_id,
      offerExpiresAt: reservation.offer_expires_at,
    })
  }

  /**
   * The patron's Publizon reservations that are still queued - what a Biblio
   * reservation without an offer is. A redeemable one is not listed: Publizon
   * has no offer to accept, it answers the material as loanable instead (see
   * LoanDecision.createFromPublizonLoanStatus), and the rest are over.
   */
  static createFromPublizonReservations(publizonResponse: unknown): DigitalReservation[] {
    const { reservations } = PublizonReservationListSchema.parse(publizonResponse)
    return (reservations ?? [])
      .filter(reservation => reservation.status === PUBLIZON_QUEUED)
      .map(reservation => {
        const identifier = required(reservation.identifier, "a reservation's identifier")
        return new DigitalReservation({
          provider: "publizon",
          id: identifier,
          materialId: identifier,
          materialType: null,
          createdDate: required(reservation.createdDateUtc, "a reservation's createdDateUtc"),
          expectedLoanDate: reservation.expectedRedeemDateUtc ?? null,
        })
      })
  }

  static createFromBiblioReservations(biblioResponse: unknown): {
    reservations: DigitalReservation[]
    nextCursor?: string
  } {
    const parsed = GetReservationsResponseSchema.parse(biblioResponse)
    return {
      reservations: parsed.reservations.map(reservation =>
        DigitalReservation.createFromBiblioReservation(reservation)
      ),
      nextCursor: parsed.pagination.cursor,
    }
  }

  static isDeletedInBiblio(biblioResponse: unknown): boolean {
    return DeleteReservationResponseSchema.parse(biblioResponse).success
  }

  static acceptedOfferFromBiblio(biblioResponse: unknown): {
    success: boolean
    loanId?: string
  } {
    const parsed = AcceptReservationOfferResponseSchema.parse(biblioResponse)
    return { success: parsed.success, loanId: parsed.loan_id }
  }
}
