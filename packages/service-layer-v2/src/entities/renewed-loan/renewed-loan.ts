import { z } from "zod"

import type { RenewedLoanV2 } from "../../../fbs/src/generated/model"
import type { SchemaAccepts } from "../contract"
import { RenewedLoanFailed } from "./renewed-loan-failed"
import { RenewedLoanSuccess } from "./renewed-loan-success"

const RenewedLoanSchema = z.object({
  loanDetails: z.object({
    loanId: z.number().int(),
    recordId: z.string(),
    dueDate: z.string(),
  }),
  renewalStatus: z.array(z.string()),
})

export type FbsRenewedLoan = z.infer<typeof RenewedLoanSchema>

const RenewedLoansResponseSchema = z.array(RenewedLoanSchema)

type _RenewedLoanV2Contract = SchemaAccepts<typeof RenewedLoansResponseSchema, RenewedLoanV2[]>

export type RenewedLoan = RenewedLoanSuccess | RenewedLoanFailed

// A union has no class to hang its constructor on, so it lives here.
export const RenewedLoan = {
  createFromFbsRenewedLoans(fbsResponse: unknown): RenewedLoan[] {
    // FBS signals the outcome per loan as a status list; "renewed" marks
    // success, anything else is a denial reason (e.g. deniedReserved).
    return RenewedLoansResponseSchema.parse(fbsResponse).map(loan =>
      loan.renewalStatus.some(status => status.toLowerCase() === "renewed")
        ? RenewedLoanSuccess.createFromFbs(loan)
        : RenewedLoanFailed.createFromFbs(loan)
    )
  },
}
