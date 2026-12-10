import { afterEach, describe, expect, it, vi } from "vitest"

import { LoanDecision, LoanRequestResult } from "./loan-decision"

afterEach(() => {
  vi.restoreAllMocks()
})

describe("LoanDecision.createFromBiblioCanLoan", () => {
  it("maps the can-loan answer", () => {
    expect(LoanDecision.createFromBiblioCanLoan({ status: "loanable" })).toEqual({
      status: "loanable",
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
