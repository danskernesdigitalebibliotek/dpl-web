import type { BiblioCombinedQuota } from "./digital-loan-quota"

/** A quota that counts e-books and audiobooks together. */
export class DigitalLoanQuotaCombined {
  readonly splitOnFormat = false as const
  readonly orgId: string
  readonly orgName: string
  readonly maxLoans: number
  readonly maxConcurrentLoans: number
  readonly currentConcurrentLoans: number
  readonly currentMonthlyLoans: number

  private constructor(quota: BiblioCombinedQuota) {
    this.orgId = quota.org_id
    this.orgName = quota.org_name
    this.maxLoans = quota.combined_max_user_loans
    this.maxConcurrentLoans = quota.combined_max_concurrent_user_loans
    this.currentConcurrentLoans = quota.combined_current_concurrent_loans
    this.currentMonthlyLoans = quota.combined_current_monthly_loans
  }

  static createFromBiblio(quota: BiblioCombinedQuota): DigitalLoanQuotaCombined {
    return new DigitalLoanQuotaCombined(quota)
  }
}
