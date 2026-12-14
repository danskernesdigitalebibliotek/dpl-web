import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { mockJsonResponse } from "./test-utils"
import type { ServiceLayerConfig } from "./types"
import { getWork } from "./work"

const config: ServiceLayerConfig = {
  getBaseUrl: api => `https://${api}.example/graphql`,
  getAuthHeader: () => "Bearer abc",
}

const requestedUrl = (call: number) => String(vi.mocked(fetch).mock.calls[call][0])

describe("getWork", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("asks only the library's catalogue when it has the work", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(mockJsonResponse({ data: { work: { workId: "x" } } }))

    expect(await getWork(config, "x")).toMatchObject({ catalogue: "local" })
    expect(fetch).toHaveBeenCalledOnce()
    expect(requestedUrl(0)).toContain("https://fbi.example")
  })

  it("falls back to the national catalogue", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(mockJsonResponse({ data: { work: null } }))
      .mockResolvedValueOnce(mockJsonResponse({ data: { work: { workId: "x" } } }))

    expect(await getWork(config, "x")).toEqual({
      catalogue: "global",
      response: { work: { workId: "x" } },
    })
    expect(requestedUrl(1)).toContain("https://fbiGlobal.example")
  })
})
