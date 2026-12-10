import { describe, expect, it } from "vitest"

import { Work } from "./work"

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
  materialTypes: [{ materialTypeGeneral: { code: "BOOKS" } }],
  workYear: { year: 1997 },
  manifestations: { all: [fbiRecord] },
}

describe("Work.createFromFbi", () => {
  it("maps FBI's work and its records to our shape", () => {
    const work = Work.createFromFbi({ work: fbiWork })
    expect(work).toMatchObject({
      id: "work-of:870970-basis:12345678",
      catalogue: "local",
      title: "Harry Potter og De Vises Sten",
      originalTitle: "Harry Potter and the Philosopher's Stone",
      abstract: [],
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
    expect(Work.createFromFbi({ work: fbiWork })?.primaryCreator).toBe("J. K. Rowling")
    expect(Work.createFromFbi({ work: { ...fbiWork, creators: [] } })?.primaryCreator).toBeNull()
  })

  it("rejects a work without records", () => {
    expect(() => Work.createFromFbi({ work: { ...fbiWork, manifestations: { all: [] } } })).toThrow(
      /has no records/
    )
  })

  it("keeps only ISBNs among a record's identifiers", () => {
    expect(Work.createFromFbi({ work: fbiWork })?.records[0].isbns).toEqual(["9788702012345"])
  })

  it("is null when FBI knows no work by that id", () => {
    expect(Work.createFromFbi({ work: null })).toBeNull()
  })

  it("ignores fields FBI adds beyond what the query asked for", () => {
    expect(Work.createFromFbi({ work: { ...fbiWork, traceId: "abc" } })?.title).toBe(
      "Harry Potter og De Vises Sten"
    )
  })

  it("throws when the id is not a work id", () => {
    expect(() => Work.createFromFbi({ work: { ...fbiWork, workId: "12345678" } })).toThrow()
  })

  it("throws when the response is not a work answer at all", () => {
    expect(() => Work.createFromFbi({ data: null })).toThrow()
  })

  it("remembers the catalogue the work came from", () => {
    expect(Work.createFromFbi({ work: fbiWork }, "global")?.catalogue).toBe("global")
  })
})

describe("Work.title", () => {
  const titleOf = (titles: object, code = "BOOKS") =>
    Work.createFromFbi({
      work: { ...fbiWork, titles, materialTypes: [{ materialTypeGeneral: { code } }] },
    })?.title

  it("joins all full titles", () => {
    expect(titleOf({ full: ["Del 1", "Del 2"] })).toBe("Del 1, Del 2")
  })

  it("names the language of a non-Danish work", () => {
    expect(titleOf({ full: ["My Title"], titlePlusLanguage: "My Title (engelsk)" })).toBe(
      "My Title (engelsk)"
    )
  })

  it("uses the full title of a film, which already names its season or disc", () => {
    expect(
      titleOf({ full: ["Season 1, disc 2"], titlePlusLanguage: "Season 1 (engelsk)" }, "FILMS")
    ).toBe("Season 1, disc 2")
  })

  it("falls back to the original title, then to nothing", () => {
    expect(titleOf({ full: [], original: ["Original"] })).toBe("Original")
    expect(titleOf({ full: [] })).toBe("")
  })
})

describe("Work's relations", () => {
  const second = { ...fbiRecord, pid: "870970-basis:87654321" }
  const work = Work.createFromFbi({
    work: {
      ...fbiWork,
      abstract: ["First paragraph.", "Second paragraph."],
      series: [
        {
          seriesId: "s1",
          title: "Harry Potter",
          numberInSeries: "1",
          isPopular: true,
          members: [
            {
              numberInSeries: "2",
              work: {
                workId: "work-of:870970-basis:22222222",
                titles: { main: ["Hemmelighedernes Kammer"] },
              },
            },
          ],
        },
      ],
      fictionNonfiction: { code: "FICTION", display: "skønlitteratur" },
      relations: { hasReview: [{ pid: "870976-anmeld:1" }], hasAdaptation: [] },
      manifestations: {
        all: [fbiRecord, second],
        bestRepresentation: { pid: second.pid },
        latest: null,
      },
    },
  })!

  it("keeps the abstract's paragraphs", () => {
    expect(work.abstract).toEqual(["First paragraph.", "Second paragraph."])
  })

  it("names its series and their members", () => {
    expect(work.series[0]).toMatchObject({
      title: "Harry Potter",
      isPopular: true,
      readThisFirst: false,
      members: [
        {
          workId: "work-of:870970-basis:22222222",
          title: "Hemmelighedernes Kammer",
          numberInSeries: "2",
        },
      ],
    })
  })

  it("knows its best representation, and falls back to the first record", () => {
    expect(work.bestRepresentation.pid).toBe(second.pid)
    expect(work.latest.pid).toBe(fbiRecord.pid)
  })

  it("reads fiction and its reviews", () => {
    expect(work.isFiction).toBe(true)
    expect(work.reviewPids).toEqual(["870976-anmeld:1"])
  })
})

describe("Work's editions", () => {
  const edition = (pid: string, materialType: string, year: number, summary?: string) => ({
    ...fbiRecord,
    pid,
    materialTypes: [{ materialTypeSpecific: { display: materialType } }],
    edition: { summary, publicationYear: { year } },
  })
  const work = Work.createFromFbi({
    work: {
      ...fbiWork,
      manifestations: {
        all: [
          edition("870970-basis:1", "lydbog (cd)", 2010),
          edition("870970-basis:2", "bog", 2001),
          edition("870970-basis:3", "bog", 2020, "2020 (166. udgave)"),
          edition("870970-basis:4", "bog", 2020, "2020 (167. udgave)"),
        ],
        bestRepresentation: { pid: "870970-basis:1" },
      },
    },
  })!

  it("groups records by material type, newest first", () => {
    expect([...work.recordsByMaterialType.keys()]).toEqual(["bog", "lydbog (cd)"])
    expect(work.recordsByMaterialType.get("bog")?.map(record => record.pid)).toEqual([
      "870970-basis:4",
      "870970-basis:3",
      "870970-basis:2",
    ])
  })

  it("orders editions by type, then newest first, then by edition number", () => {
    expect(work.editions.map(({ pid }) => pid)).toEqual([
      "870970-basis:4",
      "870970-basis:3",
      "870970-basis:2",
      "870970-basis:1",
    ])
  })

  it("shows the best record's material type first", () => {
    expect(work.bestMaterialType).toBe("lydbog (cd)")
  })
})
