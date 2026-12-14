import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { mockJsonResponse } from "../../src/test-utils"
import { createPublizonClient } from "./client"

const baseUrl = "https://publizon.example"
const buildClient = () => createPublizonClient({ baseUrl, getAuthHeader: () => "Bearer abc" })

const requestedUrls = () => vi.mocked(fetch).mock.calls.map(([url]) => url)

describe("createPublizonClient", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  describe("getLoanDecision", () => {
    // The label reads the product, the buttons the loan status - both are
    // asked, cost-free or not, as the page always has.
    it("asks both the product and the loan status", async () => {
      vi.mocked(fetch)
        .mockResolvedValueOnce(mockJsonResponse({ product: { costFree: true } }))
        .mockResolvedValueOnce(mockJsonResponse({ loanStatus: 5 }))

      expect(await buildClient().getLoanDecision("9788758859668")).toMatchObject({
        status: "reservable",
        available: true,
        loanProvider: "selection",
      })
      expect(requestedUrls()).toEqual([
        `${baseUrl}/v1/products/9788758859668`,
        `${baseUrl}/v1/loanstatus/9788758859668`,
      ])
    })

    // A failed Publizon answer has always shown the material as available
    // and offered nothing.
    it("answers rather than fails when Publizon does", async () => {
      vi.spyOn(console, "error").mockImplementation(() => {})
      vi.mocked(fetch).mockResolvedValue(mockJsonResponse({ code: 128 }, 404))

      expect(await buildClient().getLoanDecision("978")).toMatchObject({
        status: "unavailable",
        available: true,
      })
      expect(console.error).toHaveBeenCalledTimes(2)
      vi.restoreAllMocks()
    })
  })

  it("counts no loans when only the patron's loans fail", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    vi.mocked(fetch)
      .mockResolvedValueOnce(
        mockJsonResponse({
          maxConcurrentEbookLoansPerBorrower: 5,
          maxConcurrentAudioLoansPerBorrower: 3,
        })
      )
      .mockResolvedValueOnce(mockJsonResponse({}, 500))

    expect(await buildClient().getLoanQuota()).toMatchObject({
      maxLoans: { ebook: 5, audiobook: 3 },
      currentMonthlyLoans: { ebook: 0, audiobook: 0 },
    })
    vi.restoreAllMocks()
  })

  it("fails the quota when the library profile fails", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(mockJsonResponse({}, 500))
      .mockResolvedValueOnce(mockJsonResponse({ loans: [] }))

    await expect(buildClient().getLoanQuota()).rejects.toThrow("500")
  })

  it("creates a loan with the auth header and an encoded identifier", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      mockJsonResponse({ orderId: "order-1", expirationDateUtc: "2025-02-01T00:00:00Z" })
    )

    await buildClient().createLoan("a/b")

    expect(fetch).toHaveBeenCalledWith(`${baseUrl}/v1/user/loans/a%2Fb`, {
      method: "POST",
      headers: { authorization: "Bearer abc" },
    })
  })

  it("answers a refused loan with Publizon's code", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(mockJsonResponse({ code: 125, message: "Month" }, 400))

    expect(await buildClient().createLoan("978")).toEqual({
      failed: true,
      provider: "publizon",
      code: 125,
      message: "Month",
    })
  })

  it("reserves with the patron's contact details", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(mockJsonResponse({ code: 101 }))

    const result = await buildClient().createReservation("978", { email: "a@b.dk" })

    expect(result).toMatchObject({ failed: false, status: "reservable" })
    expect(fetch).toHaveBeenCalledWith(`${baseUrl}/v1/user/reservations/978`, {
      method: "POST",
      headers: { authorization: "Bearer abc", "content-type": "application/json" },
      body: JSON.stringify({ email: "a@b.dk" }),
    })
  })

  it("reads the quota from the library profile and the patron's loans", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(
        mockJsonResponse({
          maxConcurrentEbookLoansPerBorrower: 5,
          maxConcurrentAudioLoansPerBorrower: 3,
        })
      )
      .mockResolvedValueOnce(mockJsonResponse({ userData: { totalEbookLoans: 2 }, loans: [] }))

    expect(await buildClient().getLoanQuota()).toMatchObject({
      splitOnFormat: true,
      maxLoans: { ebook: 5, audiobook: 3 },
      currentMonthlyLoans: { ebook: 2, audiobook: 0 },
    })
    expect(requestedUrls()).toEqual([`${baseUrl}/v1/library/profile`, `${baseUrl}/v1/user/loans`])
  })
})
