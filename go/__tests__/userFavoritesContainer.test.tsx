import { cleanup, render, screen } from "@testing-library/react"
import React from "react"
import { afterEach, describe, expect, it, vi } from "vitest"

import UserFavoritesContainer from "@/components/shared/userFavorites/UserFavoritesContainer"
import { BOOKS_NEEDED } from "@/components/shared/userFavorites/helper"

const favorites = vi.fn()

vi.mock("@danskernesdigitalebibliotek/dpl-service-layer", () => ({
  useFavorites: (limit: number) => favorites(limit),
}))
vi.mock("@/components/shared/icon/Icon", () => ({ default: () => <svg /> }))
vi.mock("@/components/shared/coverPicture/CoverPicture", () => ({
  CoverPicture: () => <span />,
}))

const noCover = { thumbnail: null, xSmall: null, small: null, medium: null, large: null }

describe("UserFavoritesContainer", () => {
  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it("asks for as many favorites as the reol and its crate need", () => {
    favorites.mockReturnValue({ data: undefined, isPending: true, isError: false })
    render(<UserFavoritesContainer />)

    expect(favorites).toHaveBeenCalledWith(BOOKS_NEEDED)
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

  it("links each book to its work page and counts the whole list in the heading", () => {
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
        total: 35,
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
      screen.getByRole("heading", { name: "Bøger, jeg vil huske til senere (35)" })
    ).toBeTruthy()
  })
})
