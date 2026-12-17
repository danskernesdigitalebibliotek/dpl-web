import { describe, expect, it } from "vitest"

import { Loan } from "./loan"

describe("Loan.createFromFbsLoans", () => {
  it("maps an empty list", () => {
    expect(Loan.createFromFbsLoans([])).toEqual([])
  })

  it("maps loan details to the domain shape", () => {
    const raw = [
      {
        isRenewable: true,
        isLongtermLoan: false,
        renewalStatusList: [],
        loanDetails: {
          loanId: 42,
          recordId: "12345678",
          dueDate: "2026-07-16",
          loanDate: "2026-06-16",
          loanType: "loan",
          materialItemNumber: "5001234567",
          materialGroup: { name: "standard", description: "Standard" },
        },
      },
    ]

    expect(Loan.createFromFbsLoans(raw)).toEqual([
      {
        id: 42,
        recordId: "12345678",
        dueDate: "2026-07-16",
        loanDate: "2026-06-16",
        materialItemNumber: "5001234567",
        isRenewable: true,
      },
    ])
  })

  it("keeps isRenewable false when the loan cannot be renewed", () => {
    const raw = [
      {
        isRenewable: false,
        loanDetails: {
          loanId: 1,
          recordId: "1",
          dueDate: "2026-07-01",
          loanDate: "2026-06-01",
          materialItemNumber: "5001234567",
        },
      },
    ]
    expect(Loan.createFromFbsLoans(raw)).toEqual([
      {
        id: 1,
        recordId: "1",
        dueDate: "2026-07-01",
        loanDate: "2026-06-01",
        materialItemNumber: "5001234567",
        isRenewable: false,
        nonRenewableReason: "deniedOtherReason",
      },
    ])
  })

  it("coerces the denial reason from renewalStatusList on non-renewable loans", () => {
    const raw = [
      {
        isRenewable: false,
        renewalStatusList: ["deniedReserved"],
        loanDetails: {
          loanId: 1,
          recordId: "1",
          dueDate: "2026-07-01",
          loanDate: "2026-06-01",
          materialItemNumber: "5001234567",
        },
      },
    ]
    expect(Loan.createFromFbsLoans(raw)[0].nonRenewableReason).toBe("deniedReserved")
  })

  it("prefers a specific denial reason over deniedOtherReason regardless of order", () => {
    // FBS has been observed sending the generic code first.
    const raw = [
      {
        isRenewable: false,
        renewalStatusList: ["deniedOtherReason", "deniedMaxRenewalsReached"],
        loanDetails: {
          loanId: 1,
          recordId: "1",
          dueDate: "2026-07-01",
          loanDate: "2026-06-01",
          materialItemNumber: "5001234567",
        },
      },
    ]
    expect(Loan.createFromFbsLoans(raw)[0].nonRenewableReason).toBe("deniedMaxRenewalsReached")
  })

  it("leaves nonRenewableReason undefined on renewable loans", () => {
    const raw = [
      {
        isRenewable: true,
        renewalStatusList: [],
        loanDetails: {
          loanId: 1,
          recordId: "1",
          dueDate: "2026-07-01",
          loanDate: "2026-06-01",
          materialItemNumber: "5001234567",
        },
      },
    ]
    expect(Loan.createFromFbsLoans(raw)[0].nonRenewableReason).toBeUndefined()
  })

  it("throws on non-array input", () => {
    expect(() => Loan.createFromFbsLoans({})).toThrow()
    expect(() => Loan.createFromFbsLoans(null)).toThrow()
  })

  it("throws on missing required fields", () => {
    expect(() =>
      Loan.createFromFbsLoans([{ isRenewable: true, loanDetails: { loanId: 1 } }])
    ).toThrow()
  })
})
