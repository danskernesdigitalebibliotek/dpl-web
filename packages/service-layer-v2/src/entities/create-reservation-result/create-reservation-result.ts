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
    const parsed = ReservationResponseSchema.parse(fbsResponse)
    const first = parsed.reservationResults[0]
    if (!first) {
      throw new Error("FBS reservation response contained no results")
    }

    return parsed.success && first.reservationDetails
      ? CreateReservationSuccess.createFromFbs(first.recordId, first.reservationDetails)
      : CreateReservationFailed.createFromFbs(first)
  },
}
