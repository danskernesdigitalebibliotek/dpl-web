import { describe, expect, it } from "vitest"

import { Review } from "./review"

const manifestation = (overrides: Record<string, unknown> = {}) => ({
  pid: "870976-anmeld:1",
  recordCreationDate: "2020-03-01",
  creators: [],
  access: [],
  review: null,
  ...overrides,
})

const reviews = (...manifestations: unknown[]) => Review.createFromFbi({ manifestations })

const retriever = { __typename: "RetrieverService", id: "e1234" }
const accessUrl = { __typename: "AccessUrl", url: "https://example.dk/review", origin: "Example" }
const interLibraryLoan = { __typename: "InterLibraryLoan" }
const librarianText = {
  rating: null,
  reviewByLibrarians: [
    {
      heading: "Beskrivelse",
      content: "En god bog",
      type: "DESCRIPTION",
      manifestations: [{ pid: "870970-basis:2", titles: { main: ["Bogen"] } }, null],
    },
  ],
}

describe("Review.createFromFbi", () => {
  it("makes a review with a Retriever article a retriever review, before any link", () => {
    expect(reviews(manifestation({ access: [accessUrl, retriever] }))[0]).toMatchObject({
      kind: "retriever",
      retrieverId: "e1234",
    })
  })

  it("makes a review with a link an external review", () => {
    expect(reviews(manifestation({ access: [accessUrl], review: librarianText }))[0]).toMatchObject(
      { kind: "external" }
    )
  })

  it("makes a review with a librarian's text a librarian review", () => {
    expect(reviews(manifestation({ review: librarianText }))[0]).toMatchObject({
      kind: "librarian",
      librarianReviews: [
        {
          heading: "Beskrivelse",
          content: "En god bog",
          type: "DESCRIPTION",
          manifestations: [{ pid: "870970-basis:2", title: "Bogen" }],
        },
      ],
    })
  })

  it("makes a review with only interlibrary loan an external review without links", () => {
    expect(reviews(manifestation({ access: [interLibraryLoan] }))[0]).toMatchObject({
      kind: "external",
      links: [],
    })
  })

  it("leaves out reviews with nothing to show, and missing records", () => {
    expect(reviews(manifestation(), null)).toEqual([])
  })

  it("keeps only links with a valid url", () => {
    const broken = { ...accessUrl, url: "not a url" }
    expect(reviews(manifestation({ access: [broken, accessUrl] }))[0].links).toEqual([
      { url: "https://example.dk/review", origin: "Example" },
    ])
  })

  it("reads a rating like 4/6 as hearts, and anything else as none", () => {
    const rated = (rating: string) =>
      reviews(manifestation({ access: [accessUrl], review: { rating } }))[0].rating
    expect(rated("4/6")).toEqual({ score: 4, outOf: 6 })
    expect(rated("7/6")).toBeNull()
    expect(rated("god")).toBeNull()
  })

  it("names the reviewers as one text", () => {
    const creators = [{ display: "Anne" }, { display: "Bo" }]
    expect(reviews(manifestation({ access: [accessUrl], creators }))[0].authors).toEqual([
      "Anne",
      "Bo",
    ])
  })

  it("dates the review by first edition, then work year, then publication year", () => {
    const dated = (fields: Record<string, unknown>) =>
      reviews(manifestation({ access: [accessUrl], ...fields }))[0].date
    expect(
      dated({
        dateFirstEdition: { display: "1. marts 2020" },
        workYear: { display: "2019" },
        edition: { publicationYear: { display: "2018" } },
      })
    ).toBe("1. marts 2020")
    expect(
      dated({ workYear: { display: "2019" }, edition: { publicationYear: { display: "2018" } } })
    ).toBe("2019")
    expect(dated({ edition: { publicationYear: { display: "2018" } } })).toBe("2018")
    expect(dated({})).toBeNull()
  })

  it("names the publication the review appeared in", () => {
    expect(
      reviews(manifestation({ access: [accessUrl], hostPublication: { title: "Politiken" } }))[0]
        .publication
    ).toBe("Politiken")
  })
})
