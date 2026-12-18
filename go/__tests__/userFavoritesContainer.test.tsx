import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import React from "react"
import { afterEach, describe, expect, it, vi } from "vitest"

import UserFavoritesContainer from "@/components/shared/userFavorites/UserFavoritesContainer"
import { BOOKS_NEEDED } from "@/components/shared/userFavorites/helper"
import type { TDplCmsPublicConfig } from "@/lib/config/dpl-cms/configSchemas"
import { DplCmsConfigContext } from "@/lib/providers/DplCmsConfigContextProvider"

const favorites = vi.fn()

vi.mock("@danskernesdigitalebibliotek/dpl-service-layer", () => ({
  useFavorites: () => favorites(),
}))
const openModal = vi.fn()

vi.mock("@/store/modal.store", () => ({ openModal: (...args: unknown[]) => openModal(...args) }))
vi.mock("@/components/shared/icon/Icon", () => ({ default: () => <svg /> }))
vi.mock("@/components/shared/coverPicture/CoverPicture", () => ({
  CoverPicture: () => <span />,
}))

const cmsConfig = {
  libraryInfo: { name: "Bibliotek", baseURL: "https://bibliotek.example/" },
} as TDplCmsPublicConfig

const noCover = { thumbnail: null, xSmall: null, small: null, medium: null, large: null }

describe("UserFavoritesContainer", () => {
  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it("shows a skeleton while the list is fetched", () => {
    favorites.mockReturnValue({ data: undefined, isPending: true, isError: false })
    render(<UserFavoritesContainer />)

    expect(screen.getByRole("status")).toBeTruthy()
  })

  it("says so when the list cannot be fetched", () => {
    favorites.mockReturnValue({ data: undefined, isPending: false, isError: true })
    render(<UserFavoritesContainer />)

    expect(screen.getByText(/kunne ikke hentes lige nu/)).toBeTruthy()
  })

  it("links each book to its work page and counts the books GO shows in the heading", () => {
    favorites.mockReturnValue({
      data: {
        favorites: [
          {
            workId: "work-of:870970-basis:1",
            title: "Ilddåb",
            authors: ["Andrzej Sapkowski"],
            cover: noCover,
          },
          { workId: "work-of:870970-basis:2", title: "Hobbitten", authors: [], cover: noCover },
        ],
        unavailable: 0,
      },
      isPending: false,
      isError: false,
    })
    render(<UserFavoritesContainer />)

    const named = screen.getAllByRole("link", { name: "Tilgå værket Ilddåb af Andrzej Sapkowski" })
    expect(named[0].getAttribute("href")).toBe("/work/work-of%3A870970-basis%3A1")
    expect(screen.getAllByRole("link", { name: "Tilgå værket Hobbitten" }).length).toBeGreaterThan(
      0
    )
    expect(
      screen.getByRole("heading", { name: "Bøger, jeg vil huske til senere (2)" })
    ).toBeTruthy()
  })

  const listOf = (count: number) =>
    Array.from({ length: count }, (_, index) => ({
      workId: `work-of:870970-basis:${index + 1}`,
      title: `Bog ${index + 1}`,
      authors: [],
      cover: noCover,
    }))

  it("shows only the books the shelves need, and counts every one of them", () => {
    favorites.mockReturnValue({
      data: { favorites: listOf(40), unavailable: 0 },
      isPending: false,
      isError: false,
    })
    render(<UserFavoritesContainer />)

    expect(
      screen.getByRole("heading", { name: "Bøger, jeg vil huske til senere (40)" })
    ).toBeTruthy()
    expect(screen.queryByRole("link", { name: "Tilgå værket Bog 40" })).toBeNull()
    expect(BOOKS_NEEDED).toBeLessThan(40)
  })

  it("links to the adult site's list for the books GO cannot show", () => {
    favorites.mockReturnValue({
      data: { favorites: listOf(6), unavailable: 7 },
      isPending: false,
      isError: false,
    })
    render(
      <DplCmsConfigContext.Provider value={cmsConfig}>
        <UserFavoritesContainer />
      </DplCmsConfigContext.Provider>
    )

    expect(screen.getByText(/Du har også gemt 7 voksenbøger. Se dem på/)).toBeTruthy()
    expect(screen.getByRole("link", { name: "voksensiden" }).getAttribute("href")).toBe(
      "https://bibliotek.example/user/me/favorites"
    )
  })

  it("opens the whole list in a modal from the button", () => {
    favorites.mockReturnValue({
      data: { favorites: listOf(20), unavailable: 0 },
      isPending: false,
      isError: false,
    })
    render(<UserFavoritesContainer />)

    fireEvent.click(screen.getAllByRole("button", { name: "Se alle 20 bøger på din liste" })[0])

    expect(openModal).toHaveBeenCalledWith("FavoritesModal", {
      favorites: expect.arrayContaining([expect.objectContaining({ title: "Bog 20" })]),
    })
  })

  it("says nothing about the adult site when every book is on GO", () => {
    favorites.mockReturnValue({
      data: { favorites: listOf(6), unavailable: 0 },
      isPending: false,
      isError: false,
    })
    render(<UserFavoritesContainer />)

    expect(screen.queryByText(/voksensiden/)).toBeNull()
  })
})
