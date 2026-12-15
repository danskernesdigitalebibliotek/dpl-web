import { z } from "zod"

import type { LoanV2 } from "../../fbs/src/generated/model"
import type { RenewalFailureReason } from "../types"
import type { SchemaAccepts } from "./contract"
import { coerceReason } from "./renewed-loan/renewed-loan-failed"

const LoanDetailsSchema = z.object({
  loanId: z.number().int(),
  recordId: z.string(),
  dueDate: z.string(),
  loanDate: z.string(),
  materialItemNumber: z.string(),
})

const LoanSchema = z.object({
  isRenewable: z.boolean(),
  // Present when isRenewable is false: the FBS denial codes.
  renewalStatusList: z.array(z.string()).nullish(),
  loanDetails: LoanDetailsSchema,
})

const LoansResponseSchema = z.array(LoanSchema)

type _LoanV2Contract = SchemaAccepts<typeof LoansResponseSchema, LoanV2[]>

export class Loan {
  readonly id: number
  readonly recordId: string
  readonly dueDate: string
  readonly loanDate: string
  readonly materialItemNumber: string
  readonly isRenewable: boolean
  // Set when isRenewable is false: the first documented denial code from
  // FBS' renewalStatusList (e.g. deniedReserved when another patron waits).
  readonly nonRenewableReason: RenewalFailureReason | undefined

  private constructor(l: z.infer<typeof LoanSchema>) {
    this.id = l.loanDetails.loanId
    this.recordId = l.loanDetails.recordId
    this.dueDate = l.loanDetails.dueDate
    this.loanDate = l.loanDetails.loanDate
    this.materialItemNumber = l.loanDetails.materialItemNumber
    this.isRenewable = l.isRenewable
    this.nonRenewableReason = l.isRenewable ? undefined : coerceReason(l.renewalStatusList ?? [])
  }

  static createFromFbsLoans(fbsResponse: unknown): Loan[] {
    return LoansResponseSchema.parse(fbsResponse).map(l => new Loan(l))
  }
}
