import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import React from "react"
import { afterEach, describe, expect, it, vi } from "vitest"

import FavoriteShelves, {
  type TFavoriteBook,
} from "@/components/shared/userFavorites/FavoriteShelves"
import UserFavorites, {
  UserFavoritesError,
  UserFavoritesSkeleton,
} from "@/components/shared/userFavorites/UserFavorites"
import { BOOKS_NEEDED } from "@/components/shared/userFavorites/helper"

// SVG files and cover images do not load in tests.
vi.mock("@/components/shared/icon/Icon", () => ({ default: () => <svg /> }))
vi.mock("@/components/shared/coverPicture/CoverPicture", () => ({
  CoverPicture: ({ covers }: { covers: { thumbnail: string | null } }) => (
    <span data-testid="cover" data-thumbnail={covers.thumbnail} />
  ),
}))

const books = (count: number): TFavoriteBook[] =>
  Array.from({ length: count }, (_, index) => ({
    workId: `work-${index + 1}`,
    url: `/work/work-${index + 1}`,
    label: `Tilgå værket Bog ${index + 1}`,
    cover: {
      thumbnail: `cover-${index + 1}`,
      xSmall: null,
      small: null,
      medium: null,
      large: null,
    },
  }))

describe("FavoriteShelves", () => {
  afterEach(cleanup)

  it("links each book on a shelf to its work page, named for a screen reader", () => {
    render(<FavoriteShelves books={books(3)} total={3} layout="desktop" />)

    const link = screen.getByRole("link", { name: "Tilgå værket Bog 2" })
    expect(link.getAttribute("href")).toBe("/work/work-2")
    expect(screen.getAllByRole("link")).toHaveLength(3)
  })

  it("shows eight books and the crate on desktop when the list has a crate", () => {
    render(
      <FavoriteShelves
        books={books(BOOKS_NEEDED)}
        total={35}
        layout="desktop"
        onShowAll={() => {}}
      />
    )

    expect(screen.getAllByRole("link")).toHaveLength(8)
    expect(screen.getByRole("button", { name: "Se alle 35 bøger på din liste" })).toBeTruthy()
  })

  it("shows six books on the tablet shelves, the last two of them beside the crate", () => {
    render(
      <FavoriteShelves
        books={books(BOOKS_NEEDED)}
        total={35}
        layout="tablet"
        onShowAll={() => {}}
      />
    )

    expect(screen.getAllByRole("link")).toHaveLength(6)
    expect(screen.getAllByRole("button")).toHaveLength(1)
  })

  it("shows nine books and the crate on its own shelf on mobile", () => {
    render(
      <FavoriteShelves
        books={books(BOOKS_NEEDED)}
        total={35}
        layout="mobile"
        onShowAll={() => {}}
      />
    )

    expect(screen.getAllByRole("link")).toHaveLength(9)
    expect(screen.getAllByRole("button")).toHaveLength(1)
  })

  it("opens the whole list from the button and from the crate", () => {
    const onShowAll = vi.fn()
    render(
      <FavoriteShelves
        books={books(BOOKS_NEEDED)}
        total={35}
        layout="desktop"
        onShowAll={onShowAll}
      />
    )

    const target = screen.getByRole("button", { name: "Se alle 35 bøger på din liste" })
    fireEvent.click(target)
    fireEvent.click(screen.getByTestId("crate-front").closest("button")!)

    expect(onShowAll).toHaveBeenCalledTimes(2)
    expect(within(target).getByText("Se alle 35")).toBeTruthy()
  })

  it("marks the places on the last shelf that nothing takes with outlines", () => {
    const outlines = (layout: "mobile" | "tablet" | "desktop", count: number) => {
      const { unmount } = render(
        <FavoriteShelves books={books(count)} total={count} layout={layout} onShowAll={() => {}} />
      )
      const found = screen.queryAllByTestId("shelf-outline").length
      unmount()
      return found
    }

    // Two books and the button take three of the five places on a desktop shelf.
    expect(outlines("desktop", 7)).toBe(2)
    // One book and the button take two of the three places on a mobile shelf.
    expect(outlines("mobile", 4)).toBe(1)
    expect(outlines("tablet", 5)).toBe(2)
    // The button stands in the last place, after the outlines.
    render(<FavoriteShelves books={books(7)} total={7} layout="desktop" onShowAll={() => {}} />)
    const lastOutline = screen.getAllByTestId("shelf-outline").at(-1)!
    const button = screen.getByRole("button", { name: "Se alle 7 bøger på din liste" })
    expect(
      lastOutline.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
    cleanup()

    // A full last shelf, the crate and a shelf with the button in the last place have none.
    expect(outlines("desktop", 35)).toBe(0)
    expect(outlines("desktop", 9)).toBe(0)
    expect(outlines("mobile", 8)).toBe(0)
  })

  it("has only the button, and no crate, for a list of nine books or fewer", () => {
    render(<FavoriteShelves books={books(7)} total={7} layout="desktop" onShowAll={() => {}} />)

    expect(screen.getAllByRole("link")).toHaveLength(7)
    expect(screen.getByRole("button", { name: "Se alle 7 bøger på din liste" })).toBeTruthy()
    expect(screen.queryByTestId("crate-front")).toBeNull()
  })

  it("moves the last two books into the crate when a full shelf leaves no room for the button", () => {
    render(<FavoriteShelves books={books(5)} total={5} layout="desktop" onShowAll={() => {}} />)

    expect(screen.getAllByRole("link")).toHaveLength(3)
    expect(screen.getByRole("button", { name: "Se alle 5 bøger på din liste" })).toBeTruthy()
  })

  it("stacks the books of the crate in the order of the list, the first on top", () => {
    render(
      <FavoriteShelves
        books={books(BOOKS_NEEDED)}
        total={35}
        layout="desktop"
        onShowAll={() => {}}
      />
    )

    const crate = screen.getByTestId("crate-front").closest("button")!
    const stack = within(crate)
      .getAllByTestId("cover")
      .map(cover => cover.getAttribute("data-thumbnail"))
    // The last in the document is the one on top.
    expect(stack).toEqual(["cover-12", "cover-11", "cover-10", "cover-9"])
  })

  it("leaves out the crate and the button when nothing opens the whole list", () => {
    render(<FavoriteShelves books={books(BOOKS_NEEDED)} total={35} layout="desktop" />)

    expect(screen.queryByRole("button")).toBeNull()
    expect(screen.getAllByRole("link")).toHaveLength(8)
  })
})

describe("UserFavorites", () => {
  afterEach(cleanup)

  it("names the number of books on the list in the heading", () => {
    render(<UserFavorites books={books(3)} total={3} />)

    expect(
      screen.getByRole("heading", { name: "Bøger, jeg vil huske til senere (3)" })
    ).toBeTruthy()
  })

  it("tells a user with no favorites that the shelf is empty, and where to find a book", () => {
    render(<UserFavorites books={[]} total={0} />)

    expect(screen.getByText("Din boghylde er tom.")).toBeTruthy()
    expect(screen.getByText("Giv en bog et hjerte, så står den her.")).toBeTruthy()
    expect(
      screen.getByRole("heading", { name: "Bøger, jeg vil huske til senere (0)" })
    ).toBeTruthy()
    expect(screen.getByRole("link", { name: "Find din næste bog" }).getAttribute("href")).toBe(
      "/search"
    )
  })
})

describe("UserFavoritesSkeleton and UserFavoritesError", () => {
  afterEach(cleanup)

  it("announces that the list is loading", () => {
    render(<UserFavoritesSkeleton />)

    expect(screen.getByRole("status").textContent).toContain("Din huskeliste indlæses")
  })

  it("says the list could not be fetched, with no number", () => {
    render(<UserFavoritesError />)

    expect(screen.getByText(/kunne ikke hentes lige nu/)).toBeTruthy()
  })
})
