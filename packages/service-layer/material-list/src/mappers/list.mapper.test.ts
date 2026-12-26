import { describe, expect, it } from "vitest"

import { parseAndMapListIds } from "./list.mapper"

describe("parseAndMapListIds", () => {
  it("returns the ids in the order the service answered", () => {
    const raw = {
      id: "default",
      collections: ["work-of:870970-basis:2", "work-of:870970-basis:1"],
    }

    expect(parseAndMapListIds(raw)).toEqual(["work-of:870970-basis:2", "work-of:870970-basis:1"])
  })

  it("is empty for an empty list", () => {
    expect(parseAndMapListIds({ id: "default", collections: [] })).toEqual([])
  })

  it("ignores fields the service adds", () => {
    const raw = { id: "default", collections: ["work-of:870970-basis:1"], updated: "today" }

    expect(parseAndMapListIds(raw)).toEqual(["work-of:870970-basis:1"])
  })

  it("throws when the response is not a list at all", () => {
    expect(() => parseAndMapListIds({ collections: "work-of:870970-basis:1" })).toThrow()
    expect(() => parseAndMapListIds(null)).toThrow()
  })
})
