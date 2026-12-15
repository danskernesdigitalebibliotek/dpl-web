import type { BiblioSplitQuota } from "./digital-loan-quota"

type ByMaterialType = { ebook: number; audiobook: number }

/** A quota that counts e-books and audiobooks separately. */
export class DigitalLoanQuotaSplit {
  readonly splitOnFormat = true as const
  readonly orgId: string
  readonly orgName: string
  readonly maxLoans: ByMaterialType
  readonly maxConcurrentLoans: ByMaterialType
  readonly currentConcurrentLoans: ByMaterialType
  readonly currentMonthlyLoans: ByMaterialType

  private constructor(quota: BiblioSplitQuota) {
    this.orgId = quota.org_id
    this.orgName = quota.org_name
    this.maxLoans = quota.max_user_loans
    this.maxConcurrentLoans = quota.max_concurrent_user_loans
    this.currentConcurrentLoans = quota.current_concurrent_loans
    this.currentMonthlyLoans = quota.current_monthly_loans
  }

  static createFromBiblio(quota: BiblioSplitQuota): DigitalLoanQuotaSplit {
    return new DigitalLoanQuotaSplit(quota)
  }
}
