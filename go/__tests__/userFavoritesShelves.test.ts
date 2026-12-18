import { describe, expect, it } from "vitest"

import {
  BOOKS_NEEDED,
  DESKTOP_SHELVES,
  MOBILE_SHELVES,
  TABLET_SHELVES,
  splitIntoShelves,
} from "@/components/shared/userFavorites/helper"

const books = (count: number) => Array.from({ length: count }, (_, index) => `book-${index + 1}`)
const sizes = (shelves: string[][]) => shelves.map(shelf => shelf.length)
const withButton = { withButton: true }

describe("splitIntoShelves", () => {
  describe("a list that has no crate and whose last shelf has room for the button", () => {
    it("fills the shelves and leaves the last place to the button", () => {
      const desktop = splitIntoShelves(books(9), 9, DESKTOP_SHELVES, withButton)
      const tablet = splitIntoShelves(books(7), 7, TABLET_SHELVES, withButton)
      const mobile = splitIntoShelves(books(7), 7, MOBILE_SHELVES, withButton)

      expect(sizes(desktop.shelves)).toEqual([5, 4])
      expect(sizes(tablet.shelves)).toEqual([4, 3])
      expect(sizes(mobile.shelves)).toEqual([3, 3, 1])
      expect([desktop, tablet, mobile].map(split => split.hasCrate)).toEqual([false, false, false])
    })

    it("keeps four books and the button on one desktop shelf", () => {
      expect(sizes(splitIntoShelves(books(4), 4, DESKTOP_SHELVES, withButton).shelves)).toEqual([4])
    })
  })

  describe("a list of up to nine books whose last shelf is full", () => {
    it("moves the last two books into a crate beside the button, never onto a shelf of its own", () => {
      const { shelves, crateItems, hasCrate, crateOnOwnShelf } = splitIntoShelves(
        books(5),
        5,
        DESKTOP_SHELVES,
        withButton
      )

      expect(sizes(shelves)).toEqual([3])
      expect(crateItems).toEqual(["book-4", "book-5"])
      expect([hasCrate, crateOnOwnShelf]).toEqual([true, false])
    })

    it("moves the last two books into a crate beside the button on the tablet", () => {
      const tablet = splitIntoShelves(books(4), 4, TABLET_SHELVES, withButton)

      expect(sizes(tablet.shelves)).toEqual([2])
      expect(tablet.crateItems).toEqual(["book-3", "book-4"])
      expect(tablet.crateOnOwnShelf).toBe(false)
    })

    it("moves the last book into a crate on a shelf of its own on mobile, where two columns are too narrow", () => {
      const { shelves, crateItems, crateOnOwnShelf } = splitIntoShelves(
        books(9),
        9,
        MOBILE_SHELVES,
        withButton
      )

      expect(sizes(shelves)).toEqual([3, 3, 2])
      expect(crateItems).toEqual(["book-9"])
      expect(crateOnOwnShelf).toBe(true)
    })

    it("leaves the shelves as they are when there is no button", () => {
      const { shelves, crateItems, hasCrate } = splitIntoShelves(books(5), 5, DESKTOP_SHELVES, {
        withButton: false,
      })

      expect(sizes(shelves)).toEqual([5])
      expect([crateItems, hasCrate]).toEqual([[], false])
    })
  })

  describe("a list of more than nine books, which has a crate", () => {
    const fetched = books(BOOKS_NEEDED)

    it("puts five books on the first desktop shelf and three on the second, beside the crate", () => {
      const { shelves, hasCrate, crateItems } = splitIntoShelves(
        fetched,
        35,
        DESKTOP_SHELVES,
        withButton
      )

      expect(sizes(shelves)).toEqual([5, 3])
      expect(hasCrate).toBe(true)
      expect(crateItems).toEqual(["book-9", "book-10", "book-11", "book-12"])
    })

    it("puts four and two books on the tablet shelves, the two beside the crate", () => {
      const { shelves, crateItems } = splitIntoShelves(fetched, 35, TABLET_SHELVES, withButton)

      expect(sizes(shelves)).toEqual([4, 2])
      expect(crateItems).toEqual(["book-7", "book-8", "book-9", "book-10"])
    })

    it("fills three mobile shelves and gives the crate a shelf of its own", () => {
      const { shelves, crateItems, crateOnOwnShelf } = splitIntoShelves(
        fetched,
        35,
        MOBILE_SHELVES,
        withButton
      )

      expect(sizes(shelves)).toEqual([3, 3, 3])
      expect(crateItems).toEqual(["book-10", "book-11", "book-12", "book-13"])
      expect(crateOnOwnShelf).toBe(true)
    })

    it("has a crate at eight books on the tablet shelves, with the two books that do not fit", () => {
      const { shelves, crateItems } = splitIntoShelves(books(8), 8, TABLET_SHELVES, withButton)

      expect(sizes(shelves)).toEqual([4, 2])
      expect(crateItems).toEqual(["book-7", "book-8"])
    })

    it("has a crate at ten books, with the two books that do not fit in it", () => {
      const { shelves, crateItems } = splitIntoShelves(books(10), 10, DESKTOP_SHELVES, withButton)

      expect(sizes(shelves)).toEqual([5, 3])
      expect(crateItems).toEqual(["book-9", "book-10"])
    })

    it("leaves out a shelf with no books to put on it", () => {
      expect(sizes(splitIntoShelves(books(2), 35, DESKTOP_SHELVES, withButton).shelves)).toEqual([
        2,
      ])
    })
  })

  it("asks for as many books as any reol and its crate need", () => {
    expect(BOOKS_NEEDED).toBe(13)
  })
})
