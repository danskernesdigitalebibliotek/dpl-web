import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  catalogueSearchResponse,
  catalogueWork,
  fbiWork,
  mockJsonResponse,
  noCover,
  worksByIdResponse,
} from "../../src/test-utils"
import { createFbiClient } from "./client"

const baseUrl = "https://fbi.example/graphql"
// The client tags the url with the operation name so the request is
// identifiable in a network log - see `taggedUrl`.
const taggedUrl = `${baseUrl}?catalogueDetailsByIsbn`

const buildClient = (getAuthHeader: () => Promise<string> | string = () => "Bearer abc") =>
  createFbiClient({ baseUrl, getAuthHeader })

const bodyOf = (call: number) => {
  const [, init] = vi.mocked(fetch).mock.calls[call] as [string, RequestInit]
  return JSON.parse(init.body as string) as { query: string; variables: Record<string, unknown> }
}

describe("createFbiClient.getCatalogueDetails", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("asks for every ISBN in one search and maps the answer", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      mockJsonResponse(
        catalogueSearchResponse([
          catalogueWork("Ilddåb", ["Andrzej Sapkowski"], ["9788711234567"]),
          catalogueWork("Tættere end man tror", ["Brad Parks"], ["9788771076950"]),
        ])
      )
    )

    const result = await buildClient().getCatalogueDetails(["9788711234567", "9788771076950"])

    expect(fetch).toHaveBeenCalledTimes(1)
    expect(fetch).toHaveBeenCalledWith(taggedUrl, expect.objectContaining({ method: "POST" }))
    expect(bodyOf(0).variables).toEqual({
      cql: "term.isbn=9788711234567 OR term.isbn=9788771076950",
      // Paged by works, not by search terms: an ISBN can match more than one
      // work record, and a short page would drop a material that was asked for.
      limit: 100,
    })
    expect(result.get("9788711234567")).toEqual({
      title: "Ilddåb",
      authors: ["Andrzej Sapkowski"],
    })
  })

  // One id that is not an ISBN would cost every material in the batch its
  // correction, so anything of no ISBN shape is left out - a digit string of
  // the wrong length included. An ISBN-10's check digit may be an X.
  it("searches for the ISBNs and leaves everything else out", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      mockJsonResponse(catalogueSearchResponse([catalogueWork("Ilddåb", [], ["9788711234567"])]))
    )

    await buildClient().getCatalogueDetails([
      "9788711234567",
      "080442957X",
      "not-an-isbn",
      "12345678901",
    ])

    expect(bodyOf(0).variables.cql).toBe("term.isbn=9788711234567 OR term.isbn=080442957X")
  })

  it("asks nothing when no id is searchable", async () => {
    expect(await buildClient().getCatalogueDetails(["", "paper-book"])).toEqual(new Map())
    expect(await buildClient().getCatalogueDetails([])).toEqual(new Map())
    expect(fetch).not.toHaveBeenCalled()
  })

  it("treats a rejected CQL as a failure, not as an empty catalogue", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      mockJsonResponse({ data: { complexSearch: { errorMessage: "invalid cql", works: [] } } })
    )

    await expect(buildClient().getCatalogueDetails(["9788711234567"])).rejects.toThrow(
      /invalid cql/
    )
  })

  it("applies the auth header", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(mockJsonResponse(catalogueSearchResponse([])))

    await buildClient(async () => "Bearer xyz").getCatalogueDetails(["9788711234567"])

    expect(fetch).toHaveBeenCalledWith(
      taggedUrl,
      expect.objectContaining({
        headers: { authorization: "Bearer xyz", "content-type": "application/json" },
      })
    )
  })

  it("throws on an HTTP error", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(mockJsonResponse({}, 503))

    await expect(buildClient().getCatalogueDetails(["9788711234567"])).rejects.toThrow(/503/)
  })

  // FBI reports a rejected query in the body, with a 200 status.
  it("throws when the response carries GraphQL errors", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      mockJsonResponse({ errors: [{ message: "Invalid CQL" }] })
    )

    await expect(buildClient().getCatalogueDetails(["9788711234567"])).rejects.toThrow(
      /Invalid CQL/
    )
  })

  // Without the tag every FBI request in a network log is the same anonymous
  // POST to /graphql, which is what made this search hard to find at all.
  it("keeps a base url's own query parameters when tagging it", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(mockJsonResponse(catalogueSearchResponse([])))

    await createFbiClient({
      baseUrl: `${baseUrl}?profile=local`,
      getAuthHeader: () => "Bearer abc",
    }).getCatalogueDetails(["9788711234567"])

    expect(fetch).toHaveBeenCalledWith(
      `${baseUrl}?profile=local&catalogueDetailsByIsbn`,
      expect.anything()
    )
  })
})

describe("createFbiClient.getWorksById", () => {
  const worksUrl = `${baseUrl}?worksById`
  const ids = ["work-of:870970-basis:54871910", "work-of:870970-basis:44791668"]

  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("asks for every id in one request and maps the answer", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      mockJsonResponse(
        worksByIdResponse([
          fbiWork("Ilddåb", ["Andrzej Sapkowski"]),
          fbiWork("Tættere end man tror", ["Brad Parks"]),
        ])
      )
    )

    const result = await buildClient().getWorksById(ids)

    expect(fetch).toHaveBeenCalledTimes(1)
    expect(fetch).toHaveBeenCalledWith(worksUrl, expect.objectContaining({ method: "POST" }))
    expect(bodyOf(0).variables).toEqual({ ids })
    expect(result).toEqual(
      new Map([
        [ids[0], { title: "Ilddåb", authors: ["Andrzej Sapkowski"], cover: noCover }],
        [ids[1], { title: "Tættere end man tror", authors: ["Brad Parks"], cover: noCover }],
      ])
    )
  })

  it("asks nothing when there are no ids", async () => {
    expect(await buildClient().getWorksById([])).toEqual(new Map())
    expect(fetch).not.toHaveBeenCalled()
  })

  describe("with more ids than one request holds", () => {
    const idsUpTo = (count: number) =>
      Array.from({ length: count }, (_, index) => `work-of:${index}`)

    it("sends them in several requests, and merges the answers", async () => {
      vi.mocked(fetch).mockImplementation(async (_url, init) => {
        const { ids } = JSON.parse(init?.body as string).variables as { ids: string[] }
        return mockJsonResponse(worksByIdResponse(ids.map(id => fbiWork(id, []))))
      })

      const result = await buildClient().getWorksById(idsUpTo(250))

      expect(
        vi
          .mocked(fetch)
          .mock.calls.map((_, index) => (bodyOf(index).variables.ids as string[]).length)
      ).toEqual([100, 100, 50])
      expect([...result.keys()]).toEqual(idsUpTo(250))
    })

    it("fails when one of the requests fails", async () => {
      vi.mocked(fetch)
        .mockResolvedValueOnce(mockJsonResponse(worksByIdResponse(idsUpTo(100).map(() => null))))
        .mockResolvedValueOnce(mockJsonResponse({}, 503))
        .mockResolvedValueOnce(mockJsonResponse(worksByIdResponse(idsUpTo(50).map(() => null))))

      await expect(buildClient().getWorksById(idsUpTo(250))).rejects.toThrow(/503/)
    })
  })

  it("applies the auth header", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(mockJsonResponse(worksByIdResponse([null])))

    await buildClient(async () => "Bearer xyz").getWorksById([ids[0]])

    expect(fetch).toHaveBeenCalledWith(
      worksUrl,
      expect.objectContaining({
        headers: { authorization: "Bearer xyz", "content-type": "application/json" },
      })
    )
  })

  it("throws on an HTTP error", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(mockJsonResponse({}, 503))

    await expect(buildClient().getWorksById(ids)).rejects.toThrow(/503/)
  })

  it("throws when the response carries GraphQL errors", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      mockJsonResponse({ errors: [{ message: "Not authorized" }] })
    )

    await expect(buildClient().getWorksById(ids)).rejects.toThrow(/Not authorized/)
  })

  it("throws when FBI answers for fewer works than ids", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      mockJsonResponse(worksByIdResponse([fbiWork("Ilddåb", [])]))
    )

    await expect(buildClient().getWorksById(ids)).rejects.toThrow(/1 works for 2 ids/)
  })
})
