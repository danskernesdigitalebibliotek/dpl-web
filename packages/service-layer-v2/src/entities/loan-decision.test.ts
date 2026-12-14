import { afterEach, describe, expect, it, vi } from "vitest"

import { isCostFreeLoan } from "../digital-loans"
import { LoanDecision, LoanRequestResult } from "./loan-decision"

afterEach(() => {
  vi.restoreAllMocks()
})

describe("LoanDecision.createFromBiblioCanLoan", () => {
  it("maps the can-loan answer", () => {
    expect(LoanDecision.createFromBiblioCanLoan({ status: "loanable" })).toEqual({
      status: "loanable",
      available: true,
      unavailableReason: undefined,
      lendingBlockReason: undefined,
    })
  })

  // Only "selection" (Danish blue titles) is free and draws on no quota, so
  // this one field decides whether the material page promises "included".
  describe("the licence", () => {
    it("carries the licence a blue title is lent under", () => {
      expect(
        LoanDecision.createFromBiblioCanLoan({
          status: "loanable",
          loan_provider: "selection",
        })
      ).toMatchObject({ loanProvider: "selection" })
    })

    it.each(["free", "k-fond", "click", "package", "premium", "selection"])(
      "carries %s through unchanged",
      loanProvider => {
        expect(
          LoanDecision.createFromBiblioCanLoan({
            status: "loanable",
            loan_provider: loanProvider,
          })
        ).toMatchObject({ loanProvider })
      }
    )

    it("leaves the licence out when the adapter picked none", () => {
      // Optional by contract: absent means no provider could be selected,
      // which is not the same as a free one - the material page must then
      // promise nothing rather than call it included.
      expect(
        LoanDecision.createFromBiblioCanLoan({ status: "loanable" }).loanProvider
      ).toBeUndefined()
    })

    it("passes a licence the contract does not list through", () => {
      // It is simply not "selection", so the UI never promises it as included.
      vi.spyOn(console, "warn").mockImplementation(() => undefined)

      expect(
        LoanDecision.createFromBiblioCanLoan({
          status: "loanable",
          loan_provider: "brand-new-licence",
        })
      ).toMatchObject({ loanProvider: "brand-new-licence" })
    })
  })

  it("maps every field of the decision, not just the status", () => {
    expect(
      LoanDecision.createFromBiblioCanLoan({
        status: "unavailable",
        loan_provider: "premium",
        unavailable_reason: "not_in_catalogue",
        lending_block_reason: "too_many_loans",
      })
    ).toEqual({
      status: "unavailable",
      available: false,
      loanProvider: "premium",
      unavailableReason: "not_in_catalogue",
      lendingBlockReason: "too_many_loans",
    })
  })

  it("surfaces the adapter's own message when a 2xx body is its error envelope", () => {
    expect(() => LoanDecision.createFromBiblioCanLoan({ message: "Rate limit exceeded" })).toThrow(
      "Biblio adapter error: Rate limit exceeded"
    )
  })

  it("passes a status the contract does not list through and logs it", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined)

    expect(LoanDecision.createFromBiblioCanLoan({ status: "brand-new-status" })).toMatchObject({
      status: "brand-new-status",
    })
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('status: "brand-new-status"'))
  })

  it("throws the validation error when the body is neither answer nor error envelope", () => {
    expect(() => LoanDecision.createFromBiblioCanLoan({ unrelated: true })).toThrow(/status/)
  })
})

describe("LoanRequestResult.createFromBiblioLoanRequest", () => {
  it("surfaces the adapter's own message when a 2xx body is its error envelope", () => {
    expect(() => LoanRequestResult.createFromBiblioLoanRequest({ message: "Loan failed" })).toThrow(
      "Biblio adapter error: Loan failed"
    )
  })

  it("carries the licence the loan was actually made under", () => {
    // The request answers with the same decision shape as can-loan, so the
    // licence has to survive the extended schema too - this is the answer the
    // confirmation screen is rendered from.
    expect(
      LoanRequestResult.createFromBiblioLoanRequest({
        status: "loanable",
        loan_provider: "selection",
      })
    ).toMatchObject({ loanProvider: "selection" })
  })
})

describe("LoanDecision.createFromPublizon", () => {
  // Each answer is the body Publizon sends.
  const notCostFree = { product: { product: { costFree: false } } }

  it.each([
    [3, "loanable"],
    [4, "loanable"],
    [5, "reservable"],
  ])("maps loan status %i to %s", (loanStatus, status) => {
    expect(
      LoanDecision.createFromPublizon({ ...notCostFree, loanStatus: { loanStatus } }).status
    ).toBe(status)
  })

  // Neither loanable nor reservable, and no meaning is read into the rest.
  it.each([0, 1, 2, 6, 7])("maps any other loan status (%i) to unavailable", loanStatus => {
    expect(
      LoanDecision.createFromPublizon({ ...notCostFree, loanStatus: { loanStatus } }).status
    ).toBe("unavailable")
  })

  // The label's rule: only a queue on a product that is not cost-free.
  it.each([0, 1, 2, 3, 4, 6, 7])("shows loan status %i as available", loanStatus => {
    expect(
      LoanDecision.createFromPublizon({ ...notCostFree, loanStatus: { loanStatus } }).available
    ).toBe(true)
  })

  it("shows a queued product as unavailable", () => {
    expect(
      LoanDecision.createFromPublizon({ ...notCostFree, loanStatus: { loanStatus: 5 } }).available
    ).toBe(false)
  })

  // The buttons still follow the loan status, which the page asks regardless.
  it("shows a cost-free product as available, lent under the included licence", () => {
    const decision = LoanDecision.createFromPublizon({
      product: { product: { costFree: true } },
      loanStatus: { loanStatus: 5 },
    })

    expect(decision).toMatchObject({ status: "reservable", available: true })
    expect(isCostFreeLoan(decision.loanProvider)).toBe(true)
  })

  it("does not call a product that is not cost-free included", () => {
    expect(
      LoanDecision.createFromPublizon({ ...notCostFree, loanStatus: { loanStatus: 4 } })
        .loanProvider
    ).toBeUndefined()
  })

  it("offers nothing but shows the material available without a loan status", () => {
    expect(
      LoanDecision.createFromPublizon({ product: { product: { costFree: true } } })
    ).toMatchObject({
      status: "unavailable",
      available: true,
      loanProvider: "selection",
    })
  })

  // The label never asks the loan status without knowing the product.
  it("shows the material available without a product, whatever the loan status", () => {
    expect(LoanDecision.createFromPublizon({ loanStatus: { loanStatus: 5 } })).toMatchObject({
      status: "reservable",
      available: true,
    })
  })
})

describe("LoanDecision.available from Biblio", () => {
  it("follows isMaterialAvailable", () => {
    expect(
      LoanDecision.createFromBiblioCanLoan({ status: "monthly_limit_exceeded" }).available
    ).toBe(true)
    expect(LoanDecision.createFromBiblioCanLoan({ status: "reservable" }).available).toBe(false)
  })
})

describe("LoanRequestResult from Publizon", () => {
  it("carries the created loan, ending when Publizon says it expires", () => {
    const result = LoanRequestResult.createFromPublizonLoan("9788758859668", {
      code: 101,
      orderId: "order-1",
      expirationDateUtc: "2025-02-01T00:00:00Z",
    })

    expect(result).toMatchObject({
      failed: false,
      status: "loanable",
      loan: { provider: "publizon", id: "order-1", endDate: "2025-02-01T00:00:00Z" },
    })
  })

  it("answers a granted reservation as reservable, without a loan", () => {
    expect(LoanRequestResult.createFromPublizonReservation({ code: 101 })).toMatchObject({
      failed: false,
      status: "reservable",
      loan: undefined,
    })
  })
})
