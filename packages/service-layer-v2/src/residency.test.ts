import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { getIsResident } from "./residency"
import { mockJsonResponse } from "./test-utils"
import type { ServiceLayerConfig } from "./types"

const config: ServiceLayerConfig = {
  getBaseUrl: api => `https://${api}.example/userinfo`,
  getAuthHeader: () => "Bearer abc",
}

describe("getIsResident", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("compares the user's municipality with the library's agency", async () => {
    vi.mocked(fetch).mockResolvedValue(
      mockJsonResponse({ attributes: { municipalityAgencyId: "710100" } })
    )

    expect(await getIsResident(config, "710100")).toBe(true)
    expect(await getIsResident(config, "715100")).toBe(false)
    // The base url is the userinfo url itself.
    expect(String(vi.mocked(fetch).mock.calls[0][0])).toBe("https://userinfo.example/userinfo")
  })
})
