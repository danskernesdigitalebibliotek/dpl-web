import { afterEach, describe, expect, it, vi } from "vitest"

import { DigitalLoan } from "./digital-loan"

// Everything the contract requires; tests override only the field they are about.
const upstreamLoan = {
  id: "loan-1",
  material_id: "9788711234567",
  material_type: "ebook",
  start: "2026-08-01T10:00:00Z",
  end: "2026-08-31T10:00:00Z",
  active: true,
  title: "En bog",
  author: "Christie, Agatha",
  publisher: "Forlag",
  publish_date: "2014-11-07T00:00:00Z",
  license: { type: "selection" },
}

const response = (...loans: object[]) => ({ loans, pagination: {} })

const spyOnWarn = () => vi.spyOn(console, "warn").mockImplementation(() => undefined)

describe("DigitalLoan.createFromBiblioLoans", () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("keeps a loan of a material type outside the spec and logs it", () => {
    const warn = spyOnWarn()
    const podcast = { ...upstreamLoan, id: "loan-2", material_type: "podcast" }

    const { loans } = DigitalLoan.createFromBiblioLoans(response(upstreamLoan, podcast))

    expect(loans.map(loan => loan.materialType)).toEqual(["ebook", "podcast"])
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('material_type: "podcast"'))
  })

  it("logs an unknown value once, not on every refetch", () => {
    const warn = spyOnWarn()
    const audiobookClub = { ...upstreamLoan, material_type: "audiobook_club" }

    DigitalLoan.createFromBiblioLoans(response(audiobookClub, audiobookClub))
    DigitalLoan.createFromBiblioLoans(response(audiobookClub))

    expect(warn).toHaveBeenCalledTimes(1)
  })

  it("still throws when a field the contract requires is missing", () => {
    expect(() =>
      DigitalLoan.createFromBiblioLoans(response({ ...upstreamLoan, title: undefined }))
    ).toThrow()
  })
})

describe("DigitalLoan.createFromPublizonLoans", () => {
  it("maps a Publizon loan, keyed by its order id", () => {
    expect(
      DigitalLoan.createFromPublizonLoans({
        code: 101,
        loans: [
          {
            orderId: "order-1",
            orderDateUtc: "2025-01-01T00:00:00Z",
            loanExpireDateUtc: "2025-01-31T00:00:00Z",
            libraryBook: { identifier: "9788758859668", title: "Titel", publishersName: "Forlag" },
            fileExtensionType: 2,
          },
        ],
      })
    ).toEqual([
      {
        provider: "publizon",
        id: "order-1",
        materialId: "9788758859668",
        materialType: null,
        startDate: "2025-01-01T00:00:00Z",
        endDate: "2025-01-31T00:00:00Z",
        active: true,
        title: "Titel",
        authors: [],
        publisher: "Forlag",
        publishDate: "",
        loanProvider: undefined,
      },
    ])
  })

  it("fails a loan it could not open", () => {
    expect(() =>
      DigitalLoan.createFromPublizonLoans({ loans: [{ libraryBook: { identifier: "978" } }] })
    ).toThrow("orderId")
  })
})
