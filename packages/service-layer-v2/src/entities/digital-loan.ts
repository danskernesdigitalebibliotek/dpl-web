import { z } from "zod"

import type { GetLoansApiResponse } from "../../biblio/src/generated/model"
import { LoanProvider as BiblioLoanProvider } from "../../biblio/src/generated/model"
import type {
  CreateLoanResult as PublizonCreateLoanResult,
  LoanListResult as PublizonLoanListResult,
} from "../../publizon/src/generated/model"
import type { DigitalProvider, LoanProvider, MaterialType } from "../types"
import { MaterialTypeSchema, openStringUnion } from "./biblio-schemas"
import type { SchemaAccepts } from "./contract"
import { ApiResultSchema, required } from "./publizon-schemas"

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

export const PublizonLoanSchema = z.object({
  orderId: z.string().optional(),
  orderDateUtc: z.string().optional(),
  loanExpireDateUtc: z.string().optional(),
  isSubscriptionLoan: z.boolean().optional(),
  libraryBook: z
    .object({
      identifier: z.string().nullish(),
      title: z.string().nullish(),
      publishersName: z.string().nullish(),
    })
    .optional(),
  fileExtensionType: z.number().optional(),
})

export const PublizonLoanListSchema = ApiResultSchema.extend({
  loans: z.array(PublizonLoanSchema).nullish(),
  userData: z
    .object({ totalEbookLoans: z.number().optional(), totalAudioLoans: z.number().optional() })
    .optional(),
})

type _PublizonLoanListContract = SchemaAccepts<
  typeof PublizonLoanListSchema,
  PublizonLoanListResult
>

export const PublizonCreateLoanSchema = ApiResultSchema.extend({
  expirationDateUtc: z.string().optional(),
  orderId: z.string().optional(),
})

type _PublizonCreateLoanContract = SchemaAccepts<
  typeof PublizonCreateLoanSchema,
  PublizonCreateLoanResult
>

type DigitalLoanFields = { [K in keyof DigitalLoan]: DigitalLoan[K] }

export class DigitalLoan {
  // Who lent it, which decides where it opens: each provider has its own
  // reader and player, and its own key for the loan.
  readonly provider: DigitalProvider
  // Publizon's order id for a Publizon loan - the key its reader opens.
  readonly id: string
  readonly materialId: string
  // Null when the provider does not say: Publizon's loans name no type.
  readonly materialType: MaterialType | null
  readonly startDate: string
  readonly endDate: string
  readonly active: boolean
  // Title and authors are the catalogue's, publisher and publishDate the
  // provider's — see ADR-004 for why the correction stops there. Empty where
  // the provider does not say.
  readonly title: string
  readonly authors: string[]
  readonly publisher: string
  readonly publishDate: string
  // Which licence the loan was made under - see LoanProvider, and
  // isCostFreeLoan for which of them cost the patron nothing. Publizon names
  // none on a loan.
  readonly loanProvider: LoanProvider | undefined

  private constructor(fields: DigitalLoanFields) {
    this.provider = fields.provider
    this.id = fields.id
    this.materialId = fields.materialId
    this.materialType = fields.materialType
    this.startDate = fields.startDate
    this.endDate = fields.endDate
    this.active = fields.active
    this.title = fields.title
    this.authors = fields.authors
    this.publisher = fields.publisher
    this.publishDate = fields.publishDate
    this.loanProvider = fields.loanProvider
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
    return new DigitalLoan({
      provider: "biblio",
      id: loan.id,
      materialId: loan.material_id,
      materialType: loan.material_type,
      startDate: loan.start,
      endDate: loan.end,
      active: loan.active,
      title: loan.title,
      // The provider names one creator; the catalogue replaces this with every
      // creator it credits.
      authors: loan.author ? [loan.author] : [],
      publisher: loan.publisher,
      publishDate: loan.publish_date,
      loanProvider: loan.license.type,
    })
  }

  // Publizon lists the patron's active loans only.
  static createFromPublizonLoans(publizonResponse: unknown): DigitalLoan[] {
    const { loans } = PublizonLoanListSchema.parse(publizonResponse)
    return (loans ?? []).map(
      loan =>
        new DigitalLoan({
          provider: "publizon",
          id: required(loan.orderId, "a loan's orderId"),
          materialId: required(loan.libraryBook?.identifier, "a loan's identifier"),
          materialType: null,
          startDate: required(loan.orderDateUtc, "a loan's orderDateUtc"),
          endDate: required(loan.loanExpireDateUtc, "a loan's loanExpireDateUtc"),
          active: true,
          title: loan.libraryBook?.title ?? "",
          authors: [],
          publisher: loan.libraryBook?.publishersName ?? "",
          publishDate: "",
          loanProvider: undefined,
        })
    )
  }

  // The loan a Publizon loan request created. The answer only says when it
  // ends and how to open it; the title comes from the catalogue.
  static createFromPublizonCreatedLoan(materialId: string, publizonResponse: unknown): DigitalLoan {
    const created = PublizonCreateLoanSchema.parse(publizonResponse)
    return new DigitalLoan({
      provider: "publizon",
      id: required(created.orderId, "the created loan's orderId"),
      materialId,
      materialType: null,
      startDate: "",
      // Empty when Publizon leaves it out, which the page has always shown
      // the receipt without.
      endDate: created.expirationDateUtc ?? "",
      active: true,
      title: "",
      authors: [],
      publisher: "",
      publishDate: "",
      loanProvider: undefined,
    })
  }
}
