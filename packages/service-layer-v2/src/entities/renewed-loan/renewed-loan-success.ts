import type { FbsRenewedLoan } from "./renewed-loan"

export class RenewedLoanSuccess {
  readonly id: number
  readonly recordId: string
  readonly dueDate: string
  readonly renewed = true as const

  private constructor(loan: FbsRenewedLoan) {
    this.id = loan.loanDetails.loanId
    this.recordId = loan.loanDetails.recordId
    this.dueDate = loan.loanDetails.dueDate
  }

  static createFromFbs(loan: FbsRenewedLoan): RenewedLoanSuccess {
    return new RenewedLoanSuccess(loan)
  }
}
