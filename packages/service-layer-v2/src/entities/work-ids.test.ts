import { describe, expect, it } from "vitest"

import { recommendedWorkIdsFromFbi, searchWorkIdsFromFbi } from "./work-ids"

const workId = "work-of:870970-basis:1"

describe("recommendedWorkIdsFromFbi", () => {
  it("lists the recommended works", () => {
    expect(recommendedWorkIdsFromFbi({ recommend: { result: [{ work: { workId } }] } })).toEqual([
      workId,
    ])
  })
})

describe("searchWorkIdsFromFbi", () => {
  it("lists the works found", () => {
    expect(searchWorkIdsFromFbi({ complexSearch: { works: [{ workId }] } })).toEqual([workId])
  })

  it("treats a rejected CQL as a failure, not as nothing found", () => {
    expect(() =>
      searchWorkIdsFromFbi({ complexSearch: { errorMessage: "invalid cql", works: [] } })
    ).toThrow(/invalid cql/)
  })
})
