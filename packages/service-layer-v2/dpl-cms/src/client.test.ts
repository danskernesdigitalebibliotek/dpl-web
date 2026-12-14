import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { mockJsonResponse } from "../../src/test-utils"
import { createDplCmsClient } from "./client"

describe("createDplCmsClient.getProxiedUrl", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("sends the url as a query parameter", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(mockJsonResponse({ data: { url: "https://p.dk" } }))

    const url = await createDplCmsClient({
      baseUrl: "https://cms.example",
      getAuthHeader: () => "Bearer abc",
    }).getProxiedUrl("https://a.dk/?b=1&c=2")

    expect(url).toBe("https://p.dk")
    expect(String(vi.mocked(fetch).mock.calls[0][0])).toBe(
      "https://cms.example/dpl-url-proxy?url=https%3A%2F%2Fa.dk%2F%3Fb%3D1%26c%3D2"
    )
  })
})
