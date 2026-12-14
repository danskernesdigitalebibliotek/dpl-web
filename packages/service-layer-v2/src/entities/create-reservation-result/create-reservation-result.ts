import { z } from "zod"

import type { ReservationResponseV2 } from "../../../fbs/src/generated/model"
import type { SchemaAccepts } from "../contract"
import { CreateReservationFailed } from "./create-reservation-failed"
import { CreateReservationSuccess } from "./create-reservation-success"

const ReservationDetailsSchema = z.object({
  reservationId: z.number().int(),
  pickupBranch: z.string(),
  numberInQueue: z.number().int().optional(),
})

export type FbsReservationDetails = z.infer<typeof ReservationDetailsSchema>

const ReservationResultSchema = z.object({
  recordId: z.string(),
  result: z.string(),
  // FBS sends reservationDetails: null (not absent) on failures.
  reservationDetails: ReservationDetailsSchema.nullish(),
})

export type FbsReservationResult = z.infer<typeof ReservationResultSchema>

const ReservationResponseSchema = z.object({
  success: z.boolean(),
  reservationResults: z.array(ReservationResultSchema),
})

type _ReservationResponseV2Contract = SchemaAccepts<
  typeof ReservationResponseSchema,
  ReservationResponseV2
>

export type CreateReservationResult = CreateReservationSuccess | CreateReservationFailed

// A union has no class to hang its constructor on, so it lives here.
export const CreateReservationResult = {
  createFromFbsAddReservations(fbsResponse: unknown): CreateReservationResult {
    const { success, reservationResults: results } = ReservationResponseSchema.parse(fbsResponse)
    const first = results[0]
    if (!first) {
      throw new Error("FBS reservation response contained no results")
    }

    const reserved = results.find(result => result.reservationDetails)
    if (success && reserved?.reservationDetails) {
      return CreateReservationSuccess.createFromFbs(reserved.recordId, reserved.reservationDetails)
    }
    // One record of a parallel reservation already reserved means the patron
    // already holds a reservation for the work.
    const alreadyReserved = results.find(
      result => result.result.toLowerCase() === "already_reserved"
    )
    return CreateReservationFailed.createFromFbs(alreadyReserved ?? first)
  },
}
