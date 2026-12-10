import { describe, expect, it } from "vitest"

import { worksByIdResult, worksByIdWork } from "../../../src/test-utils"
import { parseAndMapWorksById } from "./works.mapper"

describe("parseAndMapWorksById", () => {
  it("maps each work to the position of its id", () => {
    const raw = worksByIdResult([
      worksByIdWork("Ilddåb", ["Andrzej Sapkowski"]),
      worksByIdWork("Tættere end man tror", ["Brad Parks"]),
    ])

    expect(parseAndMapWorksById(raw, ["work-of:1", "work-of:2"])).toEqual([
      { title: "Ilddåb", authors: ["Andrzej Sapkowski"] },
      { title: "Tættere end man tror", authors: ["Brad Parks"] },
    ])
  })

  it("credits every creator, not only the first", () => {
    const raw = worksByIdResult([
      worksByIdWork("FC Forza - Bo går i panik", ["Silja Lin", "Thomas Vium"]),
    ])

    expect(parseAndMapWorksById(raw, ["work-of:1"])[0]?.authors).toEqual([
      "Silja Lin",
      "Thomas Vium",
    ])
  })

  it("credits nobody for a work with no creators", () => {
    const raw = worksByIdResult([worksByIdWork("Ilddåb", [])])

    expect(parseAndMapWorksById(raw, ["work-of:1"])[0]?.authors).toEqual([])
  })

  it("leaves a gap where FBI does not know the work", () => {
    const raw = worksByIdResult([null, worksByIdWork("Ilddåb", [])])

    expect(parseAndMapWorksById(raw, ["work-of:1", "work-of:2"])).toEqual([
      undefined,
      { title: "Ilddåb", authors: [] },
    ])
  })

  it("leaves a gap for a work with no title rather than throwing", () => {
    const raw = worksByIdResult([{ ...worksByIdWork("", []), titles: { full: [] } }])

    expect(parseAndMapWorksById(raw, ["work-of:1"])).toEqual([undefined])
  })

  it("ignores fields FBI adds beyond what the query asked for", () => {
    const raw = worksByIdResult([
      { ...worksByIdWork("Ilddåb", ["Andrzej Sapkowski"]), workId: "work-of:11111111" },
    ])

    expect(parseAndMapWorksById(raw, ["work-of:1"])[0]?.title).toBe("Ilddåb")
  })

  // The answer is paired with the ids by position.
  it("throws when FBI answers for a different number of ids", () => {
    const raw = worksByIdResult([worksByIdWork("Ilddåb", [])])

    expect(() => parseAndMapWorksById(raw, ["work-of:1", "work-of:2"])).toThrow(/1 works for 2 ids/)
  })

  it("throws when the response is not a list of works at all", () => {
    expect(() => parseAndMapWorksById({ data: null }, [])).toThrow()
  })
})
