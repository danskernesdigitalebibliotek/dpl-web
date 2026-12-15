import type { FailureReason } from "../../types"
import { RESERVATION_FAILURE_REASONS } from "../../types"
import type { FbsReservationResult } from "./create-reservation-result"

const KNOWN_REASONS = new Set<string>(RESERVATION_FAILURE_REASONS)

// FBS may emit codes with mixed case or future additions ("material_Discarded"
// in the spec). Lowercase, then fall back to "unknown" for anything unrecognised
// so callers can render a generic message without a type widening.
const coerceReason = (raw: string): FailureReason => {
  const lower = raw.toLowerCase()
  return KNOWN_REASONS.has(lower) ? (lower as FailureReason) : "unknown"
}

export class CreateReservationFailed {
  readonly status = "failed" as const
  readonly recordId: string
  readonly reason: FailureReason

  private constructor(result: FbsReservationResult) {
    this.recordId = result.recordId
    this.reason = coerceReason(result.result)
  }

  static createFromFbs(result: FbsReservationResult): CreateReservationFailed {
    return new CreateReservationFailed(result)
  }
}
