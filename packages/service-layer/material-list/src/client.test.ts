import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { mockJsonResponse } from "../../src/test-utils"
import { createMaterialListClient } from "./client"

const baseUrl = "https://material-list.example"
const workId = "work-of:870970-basis:54871910"
const itemUrl = `${baseUrl}/list/default/work-of%3A870970-basis%3A54871910`

const buildClient = (getAuthHeader: () => Promise<string> | string = () => "Bearer abc") =>
  createMaterialListClient({ baseUrl, getAuthHeader })

const headers = { authorization: "Bearer abc", "accept-version": "2" }

describe("createMaterialListClient", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  describe("getIds", () => {
    it("reads the default list and returns its ids", async () => {
      vi.mocked(fetch).mockResolvedValueOnce(
        mockJsonResponse({ id: "default", collections: [workId, "work-of:870970-basis:1"] })
      )

      expect(await buildClient().getIds()).toEqual([workId, "work-of:870970-basis:1"])
      expect(fetch).toHaveBeenCalledWith(`${baseUrl}/list/default`, { method: "GET", headers })
    })

    it("applies an async auth header", async () => {
      vi.mocked(fetch).mockResolvedValueOnce(mockJsonResponse({ id: "default", collections: [] }))

      await buildClient(async () => "Bearer xyz").getIds()

      expect(fetch).toHaveBeenCalledWith(
        `${baseUrl}/list/default`,
        expect.objectContaining({ headers: { ...headers, authorization: "Bearer xyz" } })
      )
    })

    it("throws on an HTTP error", async () => {
      vi.mocked(fetch).mockResolvedValueOnce(mockJsonResponse({}, 401))

      await expect(buildClient().getIds()).rejects.toThrow(/401/)
    })

    it("throws when the response is not a list", async () => {
      vi.mocked(fetch).mockResolvedValueOnce(mockJsonResponse({ collections: "nope" }))

      await expect(buildClient().getIds()).rejects.toThrow()
    })
  })

  describe("add", () => {
    it("puts the encoded work id on the default list", async () => {
      vi.mocked(fetch).mockResolvedValueOnce(mockJsonResponse(null, 201))

      await expect(buildClient().add(workId)).resolves.toBeUndefined()
      expect(fetch).toHaveBeenCalledWith(itemUrl, { method: "PUT", headers })
    })

    it("throws on an HTTP error", async () => {
      vi.mocked(fetch).mockResolvedValueOnce(mockJsonResponse({}, 422))

      await expect(buildClient().add(workId)).rejects.toThrow(/422/)
    })
  })

  describe("remove", () => {
    it("deletes the encoded work id from the default list", async () => {
      vi.mocked(fetch).mockResolvedValueOnce(mockJsonResponse(null, 204))

      await expect(buildClient().remove(workId)).resolves.toBeUndefined()
      expect(fetch).toHaveBeenCalledWith(itemUrl, { method: "DELETE", headers })
    })

    it("counts a 404 as already removed", async () => {
      vi.mocked(fetch).mockResolvedValueOnce(mockJsonResponse({}, 404))

      await expect(buildClient().remove(workId)).resolves.toBeUndefined()
    })

    it("throws on any other HTTP error", async () => {
      vi.mocked(fetch).mockResolvedValueOnce(mockJsonResponse({}, 500))

      await expect(buildClient().remove(workId)).rejects.toThrow(/500/)
    })
  })
})
