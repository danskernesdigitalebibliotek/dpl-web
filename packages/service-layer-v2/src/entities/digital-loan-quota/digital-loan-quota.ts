import { z } from "zod"

import type { GetLoanQuotasApiResponse } from "../../../biblio/src/generated/model"
import type { LibraryProfile as PublizonLibraryProfile } from "../../../publizon/src/generated/model"
import type { SchemaAccepts } from "../contract"
import { PublizonLoanListSchema } from "../digital-loan"
import { required } from "../publizon-schemas"
import { DigitalLoanQuotaCombined } from "./digital-loan-quota-combined"
import { DigitalLoanQuotaSplit } from "./digital-loan-quota-split"

// Shared with digital-reservation-limits.ts: the adapter uses this shape
// wherever a number is given per material type.
export const ByMaterialTypeSchema = z.object({
  ebook: z.number(),
  audiobook: z.number(),
})

// Organizations either count e-books and audiobooks together (combined) or
// separately (split on format). The two shapes are discriminated by
// split_on_format.
const CombinedQuotaSchema = z.object({
  split_on_format: z.literal(false),
  org_id: z.string(),
  org_name: z.string(),
  combined_max_user_loans: z.number(),
  combined_max_concurrent_user_loans: z.number(),
  combined_current_concurrent_loans: z.number(),
  combined_current_monthly_loans: z.number(),
})

export type BiblioCombinedQuota = z.infer<typeof CombinedQuotaSchema>

const SplitQuotaSchema = z.object({
  split_on_format: z.literal(true),
  org_id: z.string(),
  org_name: z.string(),
  max_user_loans: ByMaterialTypeSchema,
  max_concurrent_user_loans: ByMaterialTypeSchema,
  current_concurrent_loans: ByMaterialTypeSchema,
  current_monthly_loans: ByMaterialTypeSchema,
})

export type BiblioSplitQuota = z.infer<typeof SplitQuotaSchema>

const GetLoanQuotasResponseSchema = z.object({
  loan_quotas: z.array(
    z.discriminatedUnion("split_on_format", [CombinedQuotaSchema, SplitQuotaSchema])
  ),
})

type _GetLoanQuotasContract = SchemaAccepts<
  typeof GetLoanQuotasResponseSchema,
  GetLoanQuotasApiResponse
>

export const PublizonLibraryProfileSchema = z.object({
  id: z.number().optional(),
  name: z.string().nullish(),
  maxConcurrentEbookLoansPerBorrower: z.number().optional(),
  maxConcurrentAudioLoansPerBorrower: z.number().optional(),
  maxConcurrentEbookReservationsPerBorrower: z.number().optional(),
  maxConcurrentAudioReservationsPerBorrower: z.number().optional(),
})

type _PublizonLibraryProfileContract = SchemaAccepts<
  typeof PublizonLibraryProfileSchema,
  PublizonLibraryProfile
>

// Publizon's file extension types, as the material page has always read them:
// undocumented, so this is the page's own guess, kept as it was.
const PUBLIZON_EBOOK_EXTENSIONS = [2, 3]
const PUBLIZON_AUDIOBOOK_EXTENSIONS = [1, 4]

// Loan quotas for the user per organization.
export type DigitalLoanQuota = DigitalLoanQuotaCombined | DigitalLoanQuotaSplit

// A union has no class to hang its constructor on, so it lives here.
export const DigitalLoanQuota = {
  createFromBiblioLoanQuotas(biblioResponse: unknown): DigitalLoanQuota[] {
    return GetLoanQuotasResponseSchema.parse(biblioResponse).loan_quotas.map(quota =>
      quota.split_on_format
        ? DigitalLoanQuotaSplit.createFromBiblio(quota)
        : DigitalLoanQuotaCombined.createFromBiblio(quota)
    )
  },

  /**
   * The library's ceilings from its profile, and the patron's loans from the
   * loan list less the subscription loans, which draw on no quota. A missing
   * total - or a loan list Publizon failed to give, `undefined` - counts as
   * no loans.
   */
  createFromPublizon(profileResponse: unknown, loansResponse: unknown): DigitalLoanQuota {
    const profile = PublizonLibraryProfileSchema.parse(profileResponse)
    const { userData, loans } =
      loansResponse === undefined ? {} : PublizonLoanListSchema.parse(loansResponse)

    const current = (total: number | undefined, extensions: number[]) => {
      const subscriptionLoans = (loans ?? []).filter(
        loan =>
          loan.isSubscriptionLoan &&
          loan.fileExtensionType !== undefined &&
          extensions.includes(loan.fileExtensionType)
      ).length
      return Math.max(0, Math.abs(total ?? 0) - subscriptionLoans)
    }

    return DigitalLoanQuotaSplit.createFromPublizon({
      orgId: String(profile.id ?? ""),
      orgName: profile.name ?? "",
      limit: {
        ebook: required(profile.maxConcurrentEbookLoansPerBorrower, "maxConcurrentEbookLoans"),
        audiobook: required(profile.maxConcurrentAudioLoansPerBorrower, "maxConcurrentAudioLoans"),
      },
      current: {
        ebook: current(userData?.totalEbookLoans, PUBLIZON_EBOOK_EXTENSIONS),
        audiobook: current(userData?.totalAudioLoans, PUBLIZON_AUDIOBOOK_EXTENSIONS),
      },
    })
  },
}
