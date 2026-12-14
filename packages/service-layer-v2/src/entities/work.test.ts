import { describe, expect, it } from "vitest"

import { Work, WorkSummary } from "./work"

const fbiRecord = {
  pid: "870970-basis:12345678",
  titles: { main: ["Harry Potter og De Vises Sten"] },
  creators: [{ display: "J. K. Rowling" }],
  materialTypes: [{ materialTypeSpecific: { display: "bog" } }],
  edition: { publicationYear: { year: 1998 } },
  identifiers: [
    { type: "ISBN", value: "9788702012345" },
    { type: "FAUST", value: "12345678" },
  ],
}

const fbiWork = {
  workId: "work-of:870970-basis:12345678",
  titles: {
    full: ["Harry Potter og De Vises Sten"],
    original: ["Harry Potter and the Philosopher's Stone"],
  },
  abstract: null,
  creators: [{ display: "J. K. Rowling" }, { display: "Hanna Lützen" }],
  genreAndForm: ["fantasy"],
  workYear: { year: 1997 },
  manifestations: { all: [fbiRecord] },
}

describe("Work.createFromFbiWorkById", () => {
  it("maps FBI's work and its records to our shape", () => {
    const work = Work.createFromFbiWorkById({ work: fbiWork })
    expect(work).toMatchObject({
      id: "work-of:870970-basis:12345678",
      title: "Harry Potter og De Vises Sten",
      originalTitle: "Harry Potter and the Philosopher's Stone",
      abstract: null,
      creators: ["J. K. Rowling", "Hanna Lützen"],
      genreAndForm: ["fantasy"],
      firstPublishedYear: 1997,
    })
    expect(work?.records).toHaveLength(1)
    expect(work?.records[0]).toMatchObject({
      pid: "870970-basis:12345678",
      title: "Harry Potter og De Vises Sten",
      creators: ["J. K. Rowling"],
      materialType: "bog",
      publicationYear: 1998,
    })
  })

  it("names the first creator as primary", () => {
    expect(Work.createFromFbiWorkById({ work: fbiWork })?.primaryCreator).toBe("J. K. Rowling")
    expect(
      Work.createFromFbiWorkById({ work: { ...fbiWork, creators: [] } })?.primaryCreator
    ).toBeNull()
  })

  it("rejects a work without records", () => {
    expect(() =>
      Work.createFromFbiWorkById({ work: { ...fbiWork, manifestations: { all: [] } } })
    ).toThrow(/has no records/)
  })

  it("keeps only ISBNs among a record's identifiers", () => {
    expect(Work.createFromFbiWorkById({ work: fbiWork })?.records[0].isbns).toEqual([
      "9788702012345",
    ])
  })

  it("is null when FBI knows no work by that id", () => {
    expect(Work.createFromFbiWorkById({ work: null })).toBeNull()
  })

  it("ignores fields FBI adds beyond what the query asked for", () => {
    expect(
      Work.createFromFbiWorkById({ work: { ...fbiWork, dk5MainEntry: { code: "86" } } })?.title
    ).toBe("Harry Potter og De Vises Sten")
  })

  it("throws when the id is not a work id", () => {
    expect(() => Work.createFromFbiWorkById({ work: { ...fbiWork, workId: "12345678" } })).toThrow()
  })

  it("names the work and record when a record does not parse", () => {
    const badRecord = { ...fbiRecord, pid: "12345678" }
    expect(() =>
      Work.createFromFbiWorkById({ work: { ...fbiWork, manifestations: { all: [badRecord] } } })
    ).toThrow("Work work-of:870970-basis:12345678: record 0 does not parse")
  })

  it("throws when the response is not a work answer at all", () => {
    expect(() => Work.createFromFbiWorkById({ data: null })).toThrow()
  })
})

describe("WorkSummary.createFromFbi", () => {
  const fbiSummary = {
    workId: "work-of:870970-basis:12345678",
    titles: { full: ["Harry Potter og De Vises Sten"] },
    creators: [{ display: "J. K. Rowling" }],
  }

  it("maps the fields a list of works shows", () => {
    expect(WorkSummary.createFromFbi(fbiSummary)).toMatchObject({
      id: "work-of:870970-basis:12345678",
      title: "Harry Potter og De Vises Sten",
      creators: ["J. K. Rowling"],
      primaryCreator: "J. K. Rowling",
    })
  })

  it("throws when the id is not a work id", () => {
    expect(() => WorkSummary.createFromFbi({ ...fbiSummary, workId: "12345678" })).toThrow()
  })

  it("maps a search answer's works, in FBI's order", () => {
    const second = { ...fbiSummary, workId: "work-of:870970-basis:87654321" }
    const found = WorkSummary.createFromFbiSearch({
      complexSearch: { errorMessage: null, works: [fbiSummary, second] },
    })
    expect(found.map(({ id }) => id)).toEqual([
      "work-of:870970-basis:12345678",
      "work-of:870970-basis:87654321",
    ])
  })

  it("throws when FBI rejects the search, rather than reading it as nothing found", () => {
    expect(() =>
      WorkSummary.createFromFbiSearch({
        complexSearch: { errorMessage: "syntax error", works: [] },
      })
    ).toThrow("FBI rejected the search: syntax error")
  })

  it("is what every Work is too", () => {
    expect(Work.createFromFbiWorkById({ work: fbiWork })).toBeInstanceOf(WorkSummary)
  })
})
