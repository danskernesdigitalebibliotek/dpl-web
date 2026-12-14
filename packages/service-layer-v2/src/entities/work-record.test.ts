import { describe, expect, it } from "vitest"

import { FbiRecordSchema, WorkRecord } from "./work-record"

const record = (fields: object) =>
  WorkRecord.createFromFbi(
    FbiRecordSchema.parse({ pid: "870970-basis:12345678", titles: { main: ["Titel"] }, ...fields })
  )

describe("WorkRecord", () => {
  it("reads its ids", () => {
    const edition = record({
      identifiers: [
        { type: "ISBN", value: "9788702012345" },
        { type: "PUBLIZON", value: "9788702054321" },
      ],
    })
    expect(edition.isbns).toEqual(["9788702012345"])
    expect(edition.publizonId).toBe("9788702054321")
    expect(edition.faustId).toBe("12345678")
  })

  it("names each kind of access, and drops kinds it does not know", () => {
    const edition = record({
      access: [
        {
          __typename: "AccessUrl",
          url: "https://x",
          origin: "DBC Webarkiv",
          loginRequired: true,
          status: "OK",
        },
        { __typename: "Ereol", url: "https://ereol", origin: "Ereolen", canAlwaysBeLoaned: true },
        { __typename: "RetrieverService", id: "r1" },
        { __typename: "InterLibraryLoan", loanIsPossible: true },
        { __typename: "DigitalArticleService", issn: "0002-6506" },
        { __typename: "SomethingNew" },
      ],
    })
    expect(edition.access.map(({ type }) => type)).toEqual([
      "url",
      "ereol",
      "retriever",
      "interLibraryLoan",
      "digitalArticle",
    ])
  })

  it("flattens a table of contents into nested entries", () => {
    const edition = record({
      contents: [
        {
          heading: "Indhold",
          type: "MUSIC_TRACKS",
          entries: [
            {
              title: { display: "Side A" },
              creators: { persons: [{ display: "Prince" }], corporations: null },
              playingTime: "20:00",
              sublevel: [{ title: { display: "1999" }, playingTime: "6:15" }],
            },
          ],
        },
      ],
    })
    expect(edition.contents[0].entries[0]).toEqual({
      title: "Side A",
      creators: ["Prince"],
      contributors: [],
      playingTime: "20:00",
      entries: [
        { title: "1999", creators: [], contributors: [], playingTime: "6:15", entries: [] },
      ],
    })
  })

  it("treats lists FBI leaves out as empty", () => {
    const edition = record({ creators: null })
    expect(edition.creators).toEqual([])
    expect(edition.materialType).toBe("")
    expect(edition.audience).toEqual({ general: [], ages: [], childrenOrAdults: [] })
  })

  it("shows all main titles, else all original ones", () => {
    expect(record({ titles: { main: ["Disc 1", "Episodes 1-3"] } }).displayTitle).toBe(
      "Disc 1, Episodes 1-3"
    )
    expect(record({ titles: { main: [], original: ["Jaws", "Part 1"] } }).displayTitle).toBe(
      "Jaws, Part 1"
    )
  })

  it("takes the year from its display form when FBI sends no number", () => {
    const edition = (display: string) => ({ summary: "", publicationYear: { display, year: null } })
    expect(record({ edition: edition("2019-2021") }).publicationYear).toBe(2019)
    expect(record({ edition: edition("ukendt") }).publicationYear).toBeNull()
  })
})
