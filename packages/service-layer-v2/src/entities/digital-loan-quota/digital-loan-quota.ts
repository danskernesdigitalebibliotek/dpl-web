import { z } from "zod"

import type { GetLoanQuotasApiResponse } from "../../../biblio/src/generated/model"
import type { SchemaAccepts } from "../contract"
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
}
