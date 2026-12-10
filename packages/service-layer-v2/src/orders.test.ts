import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { placeCopy, submitOrder } from "./orders"
import { mockJsonResponse } from "./test-utils"
import type { ServiceLayerConfig } from "./types"

const config: ServiceLayerConfig = {
  getBaseUrl: api => `https://${api}.example/graphql`,
  getAuthHeader: () => "Bearer abc",
}

const request = (call: number) => {
  const [url, init] = vi.mocked(fetch).mock.calls[call] as [string, RequestInit]
  return { url, variables: JSON.parse(init.body as string).variables }
}

describe("orders", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("sends an interlibrary loan order to the national catalogue, with the user's details", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      mockJsonResponse({ data: { submitOrder: { status: "OWNED_ACCEPTED" } } })
    )

    const result = await submitOrder(config, {
      pids: ["870970-basis:1"],
      pickUpBranch: "710100",
      expires: "2027-01-01T00:00:00Z",
      userId: "1",
      userName: "Anne",
      userMail: "anne@example.dk",
    })

    expect(result).toEqual({ status: "OWNED_ACCEPTED" })
    expect(request(0).url).toBe("https://fbiGlobal.example/graphql?openOrder")
    expect(request(0).variables).toEqual({
      input: {
        pids: ["870970-basis:1"],
        pickUpBranch: "710100",
        expires: "2027-01-01T00:00:00Z",
        userParameters: { userId: "1", userName: "Anne", userMail: "anne@example.dk" },
      },
    })
  })

  it("sends a copy order to FBI's default profile", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      mockJsonResponse({ data: { elba: { placeCopyRequest: { status: "OK" } } } })
    )

    expect(await placeCopy(config, { pid: "870971-avis:1", userMail: "a@b.dk" })).toEqual({
      status: "OK",
    })
    expect(request(0).url).toBe("https://fbiDefault.example/graphql?placeCopy")
  })
})
