import { z } from "zod"

import type { GetLoansApiResponse } from "../../biblio/src/generated/model"
import { LoanProvider as BiblioLoanProvider } from "../../biblio/src/generated/model"
import type { LoanProvider, MaterialType } from "../types"
import { MaterialTypeSchema, openStringUnion } from "./biblio-schemas"
import type { SchemaAccepts } from "./contract"

// zod strips unknown keys, so new adapter fields do not break parsing. Every
// field below is required by the contract, so a missing one throws; the enum
// fields are open - see openStringUnion.
export const LoanSchema = z.object({
  id: z.string(),
  material_id: z.string(),
  material_type: MaterialTypeSchema,
  start: z.string(),
  end: z.string(),
  active: z.boolean(),
  title: z.string(),
  author: z.string(),
  publisher: z.string(),
  publish_date: z.string(),
  license: z.object({ type: openStringUnion("license.type", Object.values(BiblioLoanProvider)) }),
})

const GetLoansResponseSchema = z.object({
  loans: z.array(LoanSchema),
  pagination: z.object({
    cursor: z.string().optional(),
  }),
})

type _GetLoansContract = SchemaAccepts<typeof GetLoansResponseSchema, GetLoansApiResponse>

export class DigitalLoan {
  readonly id: string
  readonly materialId: string
  readonly materialType: MaterialType
  readonly startDate: string
  readonly endDate: string
  readonly active: boolean
  // Title and authors are the catalogue's, publisher and publishDate the
  // provider's — see ADR-004 for why the correction stops there.
  readonly title: string
  readonly authors: string[]
  readonly publisher: string
  readonly publishDate: string
  // Which licence the loan was made under - see LoanProvider, and
  // isCostFreeLoan for which of them cost the patron nothing.
  readonly loanProvider: LoanProvider

  private constructor(loan: z.infer<typeof LoanSchema>) {
    this.id = loan.id
    this.materialId = loan.material_id
    this.materialType = loan.material_type
    this.startDate = loan.start
    this.endDate = loan.end
    this.active = loan.active
    this.title = loan.title
    // The provider names one creator; the catalogue replaces this with every
    // creator it credits.
    this.authors = loan.author ? [loan.author] : []
    this.publisher = loan.publisher
    this.publishDate = loan.publish_date
    this.loanProvider = loan.license.type
  }

  static createFromBiblioLoans(biblioResponse: unknown): {
    loans: DigitalLoan[]
    nextCursor?: string
  } {
    const parsed = GetLoansResponseSchema.parse(biblioResponse)
    return {
      loans: parsed.loans.map(loan => DigitalLoan.createFromBiblioLoan(loan)),
      nextCursor: parsed.pagination.cursor,
    }
  }

  // Takes an already parsed loan: the adapter also embeds one in other answers.
  static createFromBiblioLoan(loan: z.infer<typeof LoanSchema>): DigitalLoan {
    return new DigitalLoan(loan)
  }
}
