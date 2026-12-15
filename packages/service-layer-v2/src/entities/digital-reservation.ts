import { z } from "zod"

import type {
  AcceptReservationOfferApiResponse,
  DeleteReservationApiResponse,
  GetReservationsApiResponse,
} from "../../biblio/src/generated/model"
import type { MaterialType } from "../types"
import { MaterialTypeSchema } from "./biblio-schemas"
import type { SchemaAccepts } from "./contract"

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

export class DigitalReservation {
  readonly id: string
  readonly materialId: string
  readonly materialType: MaterialType
  readonly createdDate: string
  // Date where the reservation is expected to be converted to a loan at the
  // latest.
  readonly expectedLoanDate: string
  // Set when the reservation has been offered to the user and can be
  // accepted (redeemed) as a loan.
  readonly offerId?: string
  readonly offerExpiresAt?: string

  private constructor(reservation: z.infer<typeof ReservationSchema>) {
    this.id = reservation.id
    this.materialId = reservation.material_id
    this.materialType = reservation.material_type
    this.createdDate = reservation.timestamp
    this.expectedLoanDate = reservation.loan_date
    this.offerId = reservation.offer_id
    this.offerExpiresAt = reservation.offer_expires_at
  }

  static createFromBiblioReservations(biblioResponse: unknown): {
    reservations: DigitalReservation[]
    nextCursor?: string
  } {
    const parsed = GetReservationsResponseSchema.parse(biblioResponse)
    return {
      reservations: parsed.reservations.map(reservation => new DigitalReservation(reservation)),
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
