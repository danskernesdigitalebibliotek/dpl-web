import { describe, expect, it } from "vitest"

import { fbiWork, noCover, worksByIdResult } from "../../../src/test-utils"
import { parseAndMapWorksById } from "./works.mapper"

describe("parseAndMapWorksById", () => {
  it("keys each work by the id it was asked for", () => {
    const raw = worksByIdResult([
      fbiWork("Ilddåb", ["Andrzej Sapkowski"]),
      fbiWork("Tættere end man tror", ["Brad Parks"]),
    ])

    expect(parseAndMapWorksById(raw, ["work-of:1", "work-of:2"])).toEqual(
      new Map([
        ["work-of:1", { title: "Ilddåb", authors: ["Andrzej Sapkowski"], cover: noCover }],
        ["work-of:2", { title: "Tættere end man tror", authors: ["Brad Parks"], cover: noCover }],
      ])
    )
  })

  it("credits every creator, not only the first", () => {
    const raw = worksByIdResult([
      fbiWork("FC Forza - Bo går i panik", ["Silja Lin", "Thomas Vium"]),
    ])

    expect(parseAndMapWorksById(raw, ["work-of:1"]).get("work-of:1")?.authors).toEqual([
      "Silja Lin",
      "Thomas Vium",
    ])
  })

  it("credits nobody for a work with no creators", () => {
    const raw = worksByIdResult([fbiWork("Ilddåb", [])])

    expect(parseAndMapWorksById(raw, ["work-of:1"]).get("work-of:1")?.authors).toEqual([])
  })

  it("omits the id of a work FBI does not know", () => {
    const raw = worksByIdResult([null, fbiWork("Ilddåb", [])])

    expect([...parseAndMapWorksById(raw, ["work-of:1", "work-of:2"]).keys()]).toEqual(["work-of:2"])
  })

  it("omits the id of a work with no title rather than throwing", () => {
    const raw = worksByIdResult([{ ...fbiWork("", []), titles: { full: [] } }])

    expect(parseAndMapWorksById(raw, ["work-of:1"]).size).toBe(0)
  })

  it("ignores fields FBI adds beyond what the query asked for", () => {
    const raw = worksByIdResult([
      { ...fbiWork("Ilddåb", ["Andrzej Sapkowski"]), workId: "work-of:11111111" },
    ])

    expect(parseAndMapWorksById(raw, ["work-of:1"]).get("work-of:1")?.title).toBe("Ilddåb")
  })

  it("keys by the id asked for when FBI answers with another work id", () => {
    const raw = worksByIdResult([
      {
        ...fbiWork("Harry Potter og de vises sten", ["J.K. Rowling"]),
        workId: "work-of:800010-katalog:99122014196505763",
      },
    ])

    expect(parseAndMapWorksById(raw, ["work-of:870970-basis:54871910"])).toEqual(
      new Map([
        [
          "work-of:870970-basis:54871910",
          { title: "Harry Potter og de vises sten", authors: ["J.K. Rowling"], cover: noCover },
        ],
      ])
    )
  })

  it("throws when FBI answers for a different number of ids", () => {
    const raw = worksByIdResult([fbiWork("Ilddåb", [])])

    expect(() => parseAndMapWorksById(raw, ["work-of:1", "work-of:2"])).toThrow(/1 works for 2 ids/)
  })

  it("throws when the response is not a list of works at all", () => {
    expect(() => parseAndMapWorksById({ data: null }, [])).toThrow()
  })

  it("carries the cover of the best representation as FBI gives it", () => {
    const cover = {
      thumbnail: "https://cover.test/thumb.jpg",
      xSmall: null,
      small: { url: "https://cover.test/s.jpg", width: 240, height: 320 },
      medium: null,
      large: { url: "https://cover.test/l.jpg", width: null, height: null },
    }
    const raw = worksByIdResult([fbiWork("Ilddåb", [], cover)])

    expect(parseAndMapWorksById(raw, ["work-of:1"]).get("work-of:1")?.cover).toStrictEqual(cover)
  })
})
