import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { getDigitalSample } from "./digital-sample"
import type { ServiceLayerConfig } from "./types"

describe("getDigitalSample", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  // Publizon has no sample endpoint; its player has an excerpt of every title.
  it("answers a Publizon library with its player, without asking anyone", async () => {
    const config: ServiceLayerConfig = {
      getBaseUrl: () => "https://publizon.example",
      getAuthHeader: () => "Bearer abc",
      getDigitalProvider: () => "publizon",
    }

    expect(await getDigitalSample(config, "978")).toEqual({ provider: "publizon" })
    expect(fetch).not.toHaveBeenCalled()
  })
})
