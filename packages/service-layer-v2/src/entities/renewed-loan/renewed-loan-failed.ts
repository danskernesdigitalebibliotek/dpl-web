import type { RenewalFailureReason } from "../../types"
import { RENEWAL_FAILURE_REASONS } from "../../types"
import type { FbsRenewedLoan } from "./renewed-loan"

const KNOWN_REASONS = new Map(RENEWAL_FAILURE_REASONS.map(reason => [reason.toLowerCase(), reason]))

// Pick the most specific documented denial code. FBS can send the generic
// code alongside a specific one, so deniedOtherReason only wins when
// nothing specific is present. Shared with Loan.
export const coerceReason = (statuses: string[]): RenewalFailureReason => {
  for (const status of statuses) {
    const known = KNOWN_REASONS.get(status.toLowerCase())
    if (known && known !== "deniedOtherReason") return known
  }
  return "deniedOtherReason"
}

export class RenewedLoanFailed {
  readonly id: number
  readonly recordId: string
  readonly dueDate: string
  readonly renewed = false as const
  readonly reason: RenewalFailureReason

  private constructor(loan: FbsRenewedLoan) {
    this.id = loan.loanDetails.loanId
    this.recordId = loan.loanDetails.recordId
    this.dueDate = loan.loanDetails.dueDate
    this.reason = coerceReason(loan.renewalStatus)
  }

  static createFromFbs(loan: FbsRenewedLoan): RenewedLoanFailed {
    return new RenewedLoanFailed(loan)
  }
}
