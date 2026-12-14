import { afterEach, describe, expect, it, vi } from "vitest"

import { getDigitalLoanQuota, getDigitalLoanQuotas } from "./digital-quotas"
import { DigitalLoanQuota as Quota } from "./entities/digital-loan-quota/digital-loan-quota"
import { mockJsonResponse } from "./test-utils"
import { type DigitalLoanQuota } from "./types"

const splitQuota: DigitalLoanQuota = {
  splitOnFormat: true,
  orgId: "org-1",
  orgName: "Eksempel Biblioteket",
  maxLoans: { ebook: 7, audiobook: 5 },
  maxConcurrentLoans: { ebook: 3, audiobook: 2 },
  currentConcurrentLoans: { ebook: 1, audiobook: 0 },
  currentMonthlyLoans: { ebook: 4, audiobook: 2 },
}

const combinedQuota: DigitalLoanQuota = {
  splitOnFormat: false,
  orgId: "org-2",
  orgName: "Eksempel Biblioteket",
  maxLoans: 10,
  maxConcurrentLoans: 4,
  currentConcurrentLoans: 2,
  currentMonthlyLoans: 6,
}

describe("getDigitalLoanQuota", () => {
  it("Reads the monthly counters per format when the organization splits on format", () => {
    expect(getDigitalLoanQuota({ quotas: [splitQuota], format: "ebook" })).toEqual({
      current: 4,
      limit: 7,
    })
    expect(getDigitalLoanQuota({ quotas: [splitQuota], format: "audiobook" })).toEqual({
      current: 2,
      limit: 5,
    })
  })

  it("Uses the same counters for both formats when the organization combines them", () => {
    expect(getDigitalLoanQuota({ quotas: [combinedQuota], format: "ebook" })).toEqual({
      current: 6,
      limit: 10,
    })
    expect(getDigitalLoanQuota({ quotas: [combinedQuota], format: "audiobook" })).toEqual({
      current: 6,
      limit: 10,
    })
  })

  it("Reads the concurrent counters when asked for loans held right now", () => {
    expect(
      getDigitalLoanQuota({ quotas: [splitQuota], format: "ebook", period: "concurrent" })
    ).toEqual({
      current: 1,
      limit: 3,
    })
    expect(
      getDigitalLoanQuota({ quotas: [splitQuota], format: "audiobook", period: "concurrent" })
    ).toEqual({
      current: 0,
      limit: 2,
    })
    expect(
      getDigitalLoanQuota({ quotas: [combinedQuota], format: "ebook", period: "concurrent" })
    ).toEqual({
      current: 2,
      limit: 4,
    })
  })

  it("Falls back to an unknown limit when there is no quota", () => {
    expect(getDigitalLoanQuota({ quotas: undefined, format: "ebook" })).toEqual({
      current: 0,
      limit: undefined,
    })
    expect(getDigitalLoanQuota({ quotas: [], format: "ebook" })).toEqual({
      current: 0,
      limit: undefined,
    })
  })
})

describe("getDigitalLoanQuota on a Publizon quota", () => {
  const profile = {
    id: 7,
    name: "Bibliotek",
    maxConcurrentEbookLoansPerBorrower: 5,
    maxConcurrentAudioLoansPerBorrower: 3,
  }
  const loans = {
    userData: { totalEbookLoans: 4, totalAudioLoans: 2 },
    loans: [
      { isSubscriptionLoan: true, fileExtensionType: 2 },
      { isSubscriptionLoan: true, fileExtensionType: 1 },
      { isSubscriptionLoan: false, fileExtensionType: 3 },
    ],
  }
  const quotas = [Quota.createFromPublizon(profile, loans)]

  // The numbers the page has always shown: the concurrent ceiling, against
  // the patron's loans less the subscription loans of that format.
  it.each(["monthly", "concurrent"] as const)(
    "gives the same numbers for the %s period",
    period => {
      expect(getDigitalLoanQuota({ quotas, format: "ebook", period })).toEqual({
        current: 3,
        limit: 5,
      })
      expect(getDigitalLoanQuota({ quotas, format: "audiobook", period })).toEqual({
        current: 1,
        limit: 3,
      })
    }
  )

  it("counts no loans when Publizon sends no totals", () => {
    expect(
      getDigitalLoanQuota({
        quotas: [Quota.createFromPublizon(profile, {})],
        format: "ebook",
      })
    ).toEqual({ current: 0, limit: 5 })
  })
})

describe("getDigitalLoanQuotas", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("reads the quota of a Publizon library from Publizon", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(
          mockJsonResponse({
            maxConcurrentEbookLoansPerBorrower: 5,
            maxConcurrentAudioLoansPerBorrower: 3,
          })
        )
        .mockResolvedValueOnce(mockJsonResponse({ userData: { totalEbookLoans: 1 } }))
    )

    const quotas = await getDigitalLoanQuotas({
      getBaseUrl: api => `https://${api}.example`,
      getAuthHeader: () => "Bearer abc",
      getDigitalProvider: () => "publizon",
    })

    expect(getDigitalLoanQuota({ quotas, format: "ebook" })).toEqual({ current: 1, limit: 5 })
    expect(vi.mocked(fetch).mock.calls[0][0]).toBe("https://publizon.example/v1/library/profile")
  })
})
