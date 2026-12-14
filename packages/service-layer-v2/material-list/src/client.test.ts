import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { mockJsonResponse } from "../../src/test-utils"
import { createMaterialListClient } from "./client"

const client = createMaterialListClient({
  baseUrl: "https://lists.example",
  getAuthHeader: () => "Bearer abc",
})

describe("createMaterialListClient", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("asks the default list, in version 2", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(mockJsonResponse(null))

    expect(await client.hasItem("work-of:870970-basis:1")).toBe(true)
    expect(fetch).toHaveBeenCalledWith(
      "https://lists.example/list/default/work-of%3A870970-basis%3A1",
      {
        method: "HEAD",
        headers: { authorization: "Bearer abc", "Accept-Version": "2" },
      }
    )
  })

  it("reads 404 as not on the list", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(mockJsonResponse(null, 404))

    expect(await client.hasItem("work-of:870970-basis:1")).toBe(false)
  })

  it("throws on any other error", async () => {
    vi.mocked(fetch).mockResolvedValue(mockJsonResponse(null, 500))

    await expect(client.hasItem("x")).rejects.toThrow(/500/)
    await expect(client.addItem("x")).rejects.toThrow(/500/)
    await expect(client.removeItem("x")).rejects.toThrow(/500/)
  })

  it("adds with PUT and removes with DELETE", async () => {
    vi.mocked(fetch).mockResolvedValue(mockJsonResponse(null, 201))

    await client.addItem("x")
    await client.removeItem("x")

    expect(vi.mocked(fetch).mock.calls.map(([, init]) => init?.method)).toEqual(["PUT", "DELETE"])
  })
})
