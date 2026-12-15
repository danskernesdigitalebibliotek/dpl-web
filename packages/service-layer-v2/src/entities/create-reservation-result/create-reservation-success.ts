import type { FbsReservationDetails } from "./create-reservation-result"

export class CreateReservationSuccess {
  readonly status = "success" as const
  readonly recordId: string
  readonly reservationId: number
  readonly pickupBranchId: string
  readonly numberInQueue: number | undefined

  private constructor(recordId: string, details: FbsReservationDetails) {
    this.recordId = recordId
    this.reservationId = details.reservationId
    this.pickupBranchId = details.pickupBranch
    this.numberInQueue = details.numberInQueue
  }

  static createFromFbs(recordId: string, details: FbsReservationDetails): CreateReservationSuccess {
    return new CreateReservationSuccess(recordId, details)
  }
}
