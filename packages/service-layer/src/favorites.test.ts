import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  addFavorite,
  canUseFavorites,
  getFavoriteIds,
  getFavorites,
  removeFavorite,
} from "./favorites"
import { fbiWork, mockJsonResponse, noCover, worksByIdResponse } from "./test-utils"
import type { Cover, ServiceLayerConfig } from "./types"

const config: ServiceLayerConfig = {
  getBaseUrl: api => `https://${api}.example`,
  getAuthHeader: api => `Bearer ${api}-token`,
}

const listUrl = "https://materialList.example"
const fbiUrl = "https://fbi.example"

const idOf = (n: number) => `work-of:870970-basis:${n}`
const idsUpTo = (count: number) => Array.from({ length: count }, (_, index) => idOf(index + 1))

// The list answers with `list`; FBI answers one entry per id it is asked for,
// null for an id with no title in `titles`, and with the cover in `covers`
// when there is one.
const givenServices = (
  list: string[],
  titles: Record<string, string> = {},
  covers: Record<string, Cover> = {}
) =>
  vi.mocked(fetch).mockImplementation(async (input, init) => {
    if (String(input).startsWith(listUrl)) {
      return mockJsonResponse({ id: "default", collections: list })
    }
    const { ids } = JSON.parse(init?.body as string).variables as { ids: string[] }
    return mockJsonResponse(
      worksByIdResponse(
        ids.map(id => (titles[id] ? fbiWork(titles[id], ["Forfatter"], covers[id]) : null))
      )
    )
  })

const callTo = (prefix: string) =>
  vi.mocked(fetch).mock.calls.find(([url]) => String(url).startsWith(prefix))

// The ids of each request made to FBI, in the order they were sent.
const idsAskedOfFbi = () =>
  vi
    .mocked(fetch)
    .mock.calls.filter(([url]) => String(url).startsWith(fbiUrl))
    .map(([, init]) => JSON.parse(init?.body as string).variables.ids as string[])

describe("favorites", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  describe("getFavoriteIds", () => {
    it("gives every id on the list, newest first, without asking the catalogue", async () => {
      givenServices(idsUpTo(150))

      expect(await getFavoriteIds(config)).toEqual(idsUpTo(150))
      expect(idsAskedOfFbi()).toEqual([])
    })

    it("gives an id the list holds more than once a single time", async () => {
      givenServices([idOf(1), idOf(2), idOf(1)])

      expect(await getFavoriteIds(config)).toEqual([idOf(1), idOf(2)])
    })

    it("fails when the list cannot be read", async () => {
      vi.mocked(fetch).mockResolvedValueOnce(mockJsonResponse({}, 401))

      await expect(getFavoriteIds(config)).rejects.toThrow(/401/)
    })
  })

  describe("getFavorites", () => {
    it("describes each work the list holds, in the list's order, under the list's id", async () => {
      givenServices([idOf(2), idOf(1)], { [idOf(1)]: "Ilddåb", [idOf(2)]: "Hobbitten" })

      expect(await getFavorites(config)).toEqual({
        favorites: [
          { workId: idOf(2), title: "Hobbitten", authors: ["Forfatter"], cover: noCover },
          { workId: idOf(1), title: "Ilddåb", authors: ["Forfatter"], cover: noCover },
        ],
        unavailable: 0,
      })
    })

    it("carries the cover the catalogue has of each work", async () => {
      const cover: Cover = {
        thumbnail: null,
        xSmall: null,
        small: null,
        medium: null,
        large: { url: "https://cover.test/l.jpg", width: 480, height: 640 },
      }
      givenServices([idOf(1)], { [idOf(1)]: "Ilddåb" }, { [idOf(1)]: cover })

      const { favorites } = await getFavorites(config)

      expect(favorites[0].cover).toStrictEqual(cover)
    })

    it("describes every work on the list, in the list's order", async () => {
      givenServices(idsUpTo(250), Object.fromEntries(idsUpTo(250).map(id => [id, id])))

      const { favorites } = await getFavorites(config)

      expect(favorites.map(favorite => favorite.workId)).toEqual(idsUpTo(250))
    })

    it("counts an id the list holds more than once as one work", async () => {
      givenServices([idOf(1), idOf(2), idOf(1), idOf(1)], {
        [idOf(1)]: "Ilddåb",
        [idOf(2)]: "Hobbitten",
      })

      const { unavailable } = await getFavorites(config)

      expect(idsAskedOfFbi()).toEqual([[idOf(1), idOf(2)]])
      expect(unavailable).toBe(0)
    })

    it("leaves out a work the catalogue does not know, and counts it as unavailable", async () => {
      givenServices([idOf(1), idOf(2)], { [idOf(2)]: "Hobbitten" })

      expect(await getFavorites(config)).toEqual({
        favorites: [
          { workId: idOf(2), title: "Hobbitten", authors: ["Forfatter"], cover: noCover },
        ],
        unavailable: 1,
      })
    })

    it("asks the catalogue for nothing when the list is empty", async () => {
      givenServices([])

      expect(await getFavorites(config)).toEqual({ favorites: [], unavailable: 0 })
      expect(idsAskedOfFbi()).toEqual([])
    })

    it("sends each service its own token", async () => {
      givenServices([idOf(1)], { [idOf(1)]: "Ilddåb" })

      await getFavorites(config)

      expect(callTo(listUrl)?.[1]).toMatchObject({
        headers: { authorization: "Bearer materialList-token" },
      })
      expect(callTo(fbiUrl)?.[1]).toMatchObject({
        headers: { authorization: "Bearer fbi-token" },
      })
    })

    it("fails when the list cannot be read", async () => {
      vi.mocked(fetch).mockResolvedValueOnce(mockJsonResponse({}, 401))

      await expect(getFavorites(config)).rejects.toThrow(/401/)
    })

    it("fails when the catalogue cannot be read", async () => {
      vi.mocked(fetch)
        .mockResolvedValueOnce(mockJsonResponse({ id: "default", collections: [idOf(1)] }))
        .mockResolvedValueOnce(mockJsonResponse({}, 503))

      await expect(getFavorites(config)).rejects.toThrow(/503/)
    })
  })

  describe("addFavorite", () => {
    it("puts the work on the list", async () => {
      vi.mocked(fetch).mockResolvedValueOnce(mockJsonResponse(null, 201))

      await addFavorite(config, idOf(1))

      expect(fetch).toHaveBeenCalledWith(
        `${listUrl}/list/default/work-of%3A870970-basis%3A1`,
        expect.objectContaining({
          method: "PUT",
          headers: expect.objectContaining({ authorization: "Bearer materialList-token" }),
        })
      )
    })
  })

  describe("removeFavorite", () => {
    it("takes the work off the list", async () => {
      vi.mocked(fetch).mockResolvedValueOnce(mockJsonResponse(null, 204))

      await removeFavorite(config, idOf(1))

      expect(fetch).toHaveBeenCalledWith(
        `${listUrl}/list/default/work-of%3A870970-basis%3A1`,
        expect.objectContaining({ method: "DELETE" })
      )
    })
  })

  describe("canUseFavorites", () => {
    it("allows everyone when the config says nothing", () => {
      expect(canUseFavorites(config)).toBe(true)
    })

    it("follows isPatronAuthenticated when canUseFavorites is omitted", () => {
      expect(canUseFavorites({ ...config, isPatronAuthenticated: false })).toBe(false)
    })

    it("lets canUseFavorites override isPatronAuthenticated, as for a Unilogin user", () => {
      expect(
        canUseFavorites({ ...config, isPatronAuthenticated: false, canUseFavorites: true })
      ).toBe(true)
    })
  })
})
