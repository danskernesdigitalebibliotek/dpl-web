import type { BiblioSplitQuota } from "./digital-loan-quota"

type ByMaterialType = { ebook: number; audiobook: number }

type DigitalLoanQuotaSplitFields = Omit<
  { [K in keyof DigitalLoanQuotaSplit]: DigitalLoanQuotaSplit[K] },
  "splitOnFormat"
>

/** A quota that counts e-books and audiobooks separately. */
export class DigitalLoanQuotaSplit {
  readonly splitOnFormat = true as const
  readonly orgId: string
  readonly orgName: string
  readonly maxLoans: ByMaterialType
  readonly maxConcurrentLoans: ByMaterialType
  readonly currentConcurrentLoans: ByMaterialType
  readonly currentMonthlyLoans: ByMaterialType

  private constructor(fields: DigitalLoanQuotaSplitFields) {
    this.orgId = fields.orgId
    this.orgName = fields.orgName
    this.maxLoans = fields.maxLoans
    this.maxConcurrentLoans = fields.maxConcurrentLoans
    this.currentConcurrentLoans = fields.currentConcurrentLoans
    this.currentMonthlyLoans = fields.currentMonthlyLoans
  }

  static createFromBiblio(quota: BiblioSplitQuota): DigitalLoanQuotaSplit {
    return new DigitalLoanQuotaSplit({
      orgId: quota.org_id,
      orgName: quota.org_name,
      maxLoans: quota.max_user_loans,
      maxConcurrentLoans: quota.max_concurrent_user_loans,
      currentConcurrentLoans: quota.current_concurrent_loans,
      currentMonthlyLoans: quota.current_monthly_loans,
    })
  }

  /**
   * Publizon counts one way only, so its numbers stand in for both periods:
   * the concurrent ceiling as the limit and the patron's loans minus
   * subscription loans as the count - the numbers the material page has
   * always shown, under wording that says "month".
   */
  static createFromPublizon(quota: {
    orgId: string
    orgName: string
    limit: ByMaterialType
    current: ByMaterialType
  }): DigitalLoanQuotaSplit {
    return new DigitalLoanQuotaSplit({
      orgId: quota.orgId,
      orgName: quota.orgName,
      maxLoans: quota.limit,
      maxConcurrentLoans: quota.limit,
      currentConcurrentLoans: quota.current,
      currentMonthlyLoans: quota.current,
    })
  }
}
