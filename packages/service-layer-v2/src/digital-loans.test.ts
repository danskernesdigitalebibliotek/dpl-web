import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { createDigitalLoan, getDigitalLoans, getDigitalMaterialHolding } from "./digital-loans"
import { mockJsonResponse, routeFetch } from "./test-utils"
import type { DigitalProvider, ServiceLayerConfig } from "./types"

const configFor = (provider?: DigitalProvider): ServiceLayerConfig => ({
  getBaseUrl: service => `https://${service}.example`,
  getAuthHeader: () => "Bearer abc",
  ...(provider ? { getDigitalProvider: () => provider } : {}),
})

// A loan as the adapter lends it: complete, since the mapper rejects a
// partial record.
const providerLoan = (materialId: string, title: string) => ({
  id: `loan-${materialId}`,
  material_id: materialId,
  material_type: "ebook",
  start: "2026-06-01T00:00:00.000Z",
  end: "2026-06-29T00:00:00.000Z",
  active: true,
  title,
  author: "Sherman, L.",
  publisher: "Lindhardt og Ringhof",
  publish_date: "2026-06-18T00:00:00.000Z",
  license: { type: "selection" },
})

const publizonLoan = (identifier: string) => ({
  orderId: `order-${identifier}`,
  orderDateUtc: "2025-01-01T00:00:00Z",
  loanExpireDateUtc: "2025-01-31T00:00:00Z",
  libraryBook: { identifier, title: "Publizon-titel" },
})

const biblioLends =
  (...loans: ReturnType<typeof providerLoan>[]) =>
  () =>
    mockJsonResponse({ loans, pagination: {} })
const publizonLends =
  (...identifiers: string[]) =>
  () =>
    mockJsonResponse({ code: 101, loans: identifiers.map(publizonLoan) })
const fails = () => mockJsonResponse({}, 500)
const catalogueKnowsNothing = () => mockJsonResponse({ data: { complexSearch: { works: [] } } })

describe("getDigitalMaterialHolding", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn())
    vi.spyOn(console, "error").mockImplementation(() => {})
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it("answers with the loan the patron holds on this material", async () => {
    vi.mocked(fetch).mockImplementation(
      routeFetch({
        "https://biblio.example": biblioLends(
          providerLoan("9788711234567", "The WITCHER 5"),
          providerLoan("9788758859668", "FC Forza #8: Bo går i panik")
        ),
        "https://publizon.example": publizonLends(),
      })
    )

    expect(await getDigitalMaterialHolding(configFor(), "9788758859668")).toMatchObject({
      id: "loan-9788758859668",
      materialId: "9788758859668",
      provider: "biblio",
    })
  })

  // Null rather than undefined: react-query rejects a query function that
  // resolves to undefined, and this one backs a query.
  it("answers with null when no loan is for this material", async () => {
    vi.mocked(fetch).mockImplementation(
      routeFetch({
        "https://biblio.example": biblioLends(providerLoan("9788711234567", "The WITCHER 5")),
        "https://publizon.example": publizonLends(),
      })
    )

    expect(await getDigitalMaterialHolding(configFor(), "9788758859668")).toBeNull()
  })

  // The material page has the material on screen already and uses the answer
  // for its id, so making it wait on a catalogue search would only delay the
  // borrow button - see ADR-004.
  it("does not search the catalogue", async () => {
    vi.mocked(fetch).mockImplementation(
      routeFetch({
        "https://biblio.example": biblioLends(
          providerLoan("9788758859668", "FC Forza #8: Bo går i panik")
        ),
        "https://publizon.example": publizonLends(),
      })
    )

    const loan = await getDigitalMaterialHolding(configFor(), "9788758859668")

    expect(fetch).not.toHaveBeenCalledWith(expect.stringContaining("fbi"), expect.anything())
    expect(loan?.title).toBe("FC Forza #8: Bo går i panik")
  })

  // A library that switched keeps the Publizon loans made before it did.
  it("finds a Publizon loan on a library that lends through Biblio", async () => {
    vi.mocked(fetch).mockImplementation(
      routeFetch({
        "https://biblio.example": biblioLends(),
        "https://publizon.example": publizonLends("9788758859668"),
      })
    )

    expect(await getDigitalMaterialHolding(configFor("biblio"), "9788758859668")).toMatchObject({
      id: "order-9788758859668",
      provider: "publizon",
    })
  })
})

describe("getDigitalLoans", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn())
    vi.spyOn(console, "error").mockImplementation(() => {})
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it("merges the loans of both providers on a library that lends through Biblio", async () => {
    vi.mocked(fetch).mockImplementation(
      routeFetch({
        "https://biblio.example": biblioLends(providerLoan("9788711234567", "The WITCHER 5")),
        "https://publizon.example": publizonLends("9788758859668"),
        "https://fbi.example": catalogueKnowsNothing,
      })
    )

    const { loans } = await getDigitalLoans(configFor("biblio"))

    expect(loans.map(loan => [loan.provider, loan.materialId])).toEqual([
      ["biblio", "9788711234567"],
      ["publizon", "9788758859668"],
    ])
  })

  // The page only asks the adapter once the library has switched to it.
  it("asks only Publizon on a library that lends through Publizon", async () => {
    vi.mocked(fetch).mockImplementation(
      routeFetch({
        "https://publizon.example": publizonLends("9788758859668"),
        "https://fbi.example": catalogueKnowsNothing,
      })
    )

    const { loans } = await getDigitalLoans(configFor("publizon"))

    expect(loans.map(loan => loan.provider)).toEqual(["publizon"])
  })

  it("keeps one provider's loans when the other fails, and says so", async () => {
    vi.mocked(fetch).mockImplementation(
      routeFetch({
        "https://biblio.example": fails,
        "https://publizon.example": publizonLends("9788758859668"),
        "https://fbi.example": catalogueKnowsNothing,
      })
    )

    const { loans } = await getDigitalLoans(configFor("biblio"))

    expect(loans.map(loan => loan.provider)).toEqual(["publizon"])
    expect(console.error).toHaveBeenCalledWith("Reading biblio holdings failed", expect.any(Error))
  })
})

describe("createDigitalLoan", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("borrows from the library's provider", async () => {
    vi.mocked(fetch).mockImplementation(
      routeFetch({
        "https://publizon.example/v1/user/loans/9788758859668": () =>
          mockJsonResponse({
            code: 101,
            orderId: "order-1",
            expirationDateUtc: "2025-02-01T00:00:00Z",
          }),
        "https://fbi.example": catalogueKnowsNothing,
      })
    )

    const result = await createDigitalLoan(configFor("publizon"), "9788758859668")

    expect(result).toMatchObject({
      failed: false,
      loan: { id: "order-1", endDate: "2025-02-01T00:00:00Z", provider: "publizon" },
    })
  })

  it("answers a Publizon refusal with its code", async () => {
    vi.mocked(fetch).mockImplementation(
      routeFetch({
        "https://publizon.example": () =>
          mockJsonResponse({ code: 120, message: "MaxConcurrentLoans" }, 400),
        "https://fbi.example": catalogueKnowsNothing,
      })
    )

    expect(await createDigitalLoan(configFor("publizon"), "9788758859668")).toMatchObject({
      failed: true,
      provider: "publizon",
      code: 120,
    })
  })
})
