// How the books of a list are spread over the shelves of one reol.
export type TShelfLayout = {
  // Books on a full shelf, and the columns of its grid.
  columns: number
  // The books on each shelf when the list has a crate. The crate and its button
  // take the room of the books a shelf is short of.
  rowsWithCrate: number[]
  // The crate of a long list has a shelf of its own instead of standing on the last shelf.
  crateOnOwnShelf: boolean
  // The crate of a shorter list, which only takes the last book of a full shelf
  // to make room for the button, has a shelf of its own. Where it does not, the
  // crate and the button stand on the last shelf, where the last two books were.
  displacedCrateOnOwnShelf: boolean
  // A list of up to this many books has no crate of its own: its books and the
  // button fit on the shelves.
  maxBooksWithoutCrate: number
}

// Desktop, from the 2xl breakpoint: two shelves of five; the second one carries the crate and its button.
export const DESKTOP_SHELVES: TShelfLayout = {
  columns: 5,
  rowsWithCrate: [5, 3],
  crateOnOwnShelf: false,
  displacedCrateOnOwnShelf: false,
  maxBooksWithoutCrate: 9,
}

// Tablet, up to the 2xl breakpoint: two shelves of four; the crate and its button stand beside the
// last two books.
export const TABLET_SHELVES: TShelfLayout = {
  columns: 4,
  rowsWithCrate: [4, 2],
  crateOnOwnShelf: false,
  displacedCrateOnOwnShelf: false,
  maxBooksWithoutCrate: 7,
}

// Mobile: three shelves of three; the crate stands on a fourth shelf.
export const MOBILE_SHELVES: TShelfLayout = {
  columns: 3,
  rowsWithCrate: [3, 3, 3],
  crateOnOwnShelf: true,
  displacedCrateOnOwnShelf: true,
  maxBooksWithoutCrate: 9,
}

// How many covers the crate of a long list shows.
export const CRATE_COVERS = 4

const booksOnShelves = (layout: TShelfLayout) =>
  layout.rowsWithCrate.reduce((sum, books) => sum + books, 0)

// How many books to ask for: what the reol that shows the most books has on its shelves with a
// crate, and the covers for the crate.
export const BOOKS_NEEDED =
  Math.max(
    booksOnShelves(DESKTOP_SHELVES),
    booksOnShelves(TABLET_SHELVES),
    booksOnShelves(MOBILE_SHELVES)
  ) + CRATE_COVERS

// The crate and the button together take two columns when they take the room of books.
export const CRATE_AND_BUTTON_COLUMNS = 2

// A crate on a shelf of its own, which has the whole shelf for it and its button, takes one book.
const BOOKS_FOR_CRATE_ON_OWN_SHELF = 1

const chunk = <T>(items: T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size)
  )

const splitByRows = <T>(items: T[], rows: number[]): T[][] => {
  let start = 0
  return rows.map(size => {
    const row = items.slice(start, start + size)
    start += size
    return row
  })
}

/**
 * Sorts the books of a list onto shelves, with the button to the whole list in
 * the last place on the last shelf. The button never has a shelf of its own.
 *
 * - A list of more books than the shelves hold with the button has a crate with
 *   the covers of the books after the last one on a shelf.
 * - A shorter list has a crate only when its last shelf is full: the button
 *   needs the place. The last two books move into a crate beside it, or the
 *   last book into a crate on a shelf of its own where two columns are too
 *   narrow for both.
 *
 * `total` counts the whole list, `items` only the books that were fetched.
 */
export const splitIntoShelves = <T>(
  items: T[],
  total: number,
  layout: TShelfLayout,
  { withButton }: { withButton: boolean }
) => {
  if (total > layout.maxBooksWithoutCrate) {
    const shelves = splitByRows(items, layout.rowsWithCrate).filter(shelf => shelf.length > 0)
    const shown = shelves.flat().length
    return {
      shelves,
      crateItems: items.slice(shown, shown + CRATE_COVERS),
      hasCrate: true,
      crateOnOwnShelf: layout.crateOnOwnShelf,
    }
  }

  const shelves = chunk(items, layout.columns)
  const lastShelf = shelves.at(-1)
  if (withButton && lastShelf?.length === layout.columns) {
    const displaced = layout.displacedCrateOnOwnShelf
      ? BOOKS_FOR_CRATE_ON_OWN_SHELF
      : CRATE_AND_BUTTON_COLUMNS
    const crateItems = lastShelf.splice(layout.columns - displaced)
    return {
      shelves,
      crateItems,
      hasCrate: true,
      crateOnOwnShelf: layout.displacedCrateOnOwnShelf,
    }
  }

  return { shelves, crateItems: [], hasCrate: false, crateOnOwnShelf: false }
}
