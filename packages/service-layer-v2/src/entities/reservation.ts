import { z } from "zod"

import type { ReservationDetailsV2 } from "../../fbs/src/generated/model"
import type { SchemaAccepts } from "./contract"

const ReservationDetailsSchema = z.object({
  recordId: z.string(),
  reservationId: z.number().int(),
  pickupBranch: z.string(),
  numberInQueue: z.number().int().nullish(),
  state: z.string(),
  pickupDeadline: z.string().nullish(),
  pickupNumber: z.string().nullish(),
})

const ReservationsResponseSchema = z.array(ReservationDetailsSchema)

type _ReservationDetailsV2Contract = SchemaAccepts<
  typeof ReservationsResponseSchema,
  ReservationDetailsV2[]
>

export class Reservation {
  readonly id: number
  readonly recordId: string
  readonly pickupBranchId: string
  readonly numberInQueue: number | undefined
  readonly state: string
  // Set once the reservation is ready for pickup.
  readonly pickupDeadline: string | undefined
  readonly pickupNumber: string | undefined

  private constructor(r: z.infer<typeof ReservationDetailsSchema>) {
    this.id = r.reservationId
    this.recordId = r.recordId
    this.pickupBranchId = r.pickupBranch
    this.numberInQueue = r.numberInQueue ?? undefined
    this.state = r.state
    this.pickupDeadline = r.pickupDeadline ?? undefined
    this.pickupNumber = r.pickupNumber ?? undefined
  }

  static createFromFbsReservations(fbsResponse: unknown): Reservation[] {
    return ReservationsResponseSchema.parse(fbsResponse).map(r => new Reservation(r))
  }
}
