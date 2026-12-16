// How the books of a list are spread over the shelves of one reol.
export type TShelfLayout = {
  // Books on a full shelf, and the columns of its grid.
  columns: number
  // The books on each shelf when the list has a crate. The crate and its button
  // take the room of the books a shelf is short of.
  rowsWithCrate: number[]
  // The crate has a shelf of its own instead of standing on the last shelf.
  crateOnOwnShelf: boolean
}

// Desktop: two shelves of five; the second one carries the crate and its button.
export const DESKTOP_SHELVES: TShelfLayout = {
  columns: 5,
  rowsWithCrate: [5, 3],
  crateOnOwnShelf: false,
}

// Tablet: shelves of four; the crate and its button stand beside the last book.
export const TABLET_SHELVES: TShelfLayout = {
  columns: 4,
  rowsWithCrate: [4, 4, 1],
  crateOnOwnShelf: false,
}

// Mobile: three shelves of three; the crate stands on a fourth shelf.
export const MOBILE_SHELVES: TShelfLayout = {
  columns: 3,
  rowsWithCrate: [3, 3, 3],
  crateOnOwnShelf: true,
}

// A list of up to this many books has no crate of its own.
export const MAX_BOOKS_WITHOUT_CRATE = 9

// How many covers the crate of a long list shows.
export const CRATE_COVERS = 4

// How many books to ask for: what any reol shows with a crate, and the covers for the crate.
export const BOOKS_NEEDED = 9 + CRATE_COVERS

// The crate and the button together take two columns when they take the room of books.
const CRATE_AND_BUTTON_COLUMNS = 2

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
 * - A list of more than nine books has a crate with the covers of the books
 *   after the last one on a shelf.
 * - A shorter list has a crate only when its last shelf is full: the button
 *   needs the place, and the last two books move into a crate beside it.
 *
 * `total` counts the whole list, `items` only the books that were fetched.
 */
export const splitIntoShelves = <T>(
  items: T[],
  total: number,
  layout: TShelfLayout,
  { withButton }: { withButton: boolean }
) => {
  if (total > MAX_BOOKS_WITHOUT_CRATE) {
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
    const crateItems = lastShelf.splice(layout.columns - CRATE_AND_BUTTON_COLUMNS)
    return { shelves, crateItems, hasCrate: true, crateOnOwnShelf: false }
  }

  return { shelves, crateItems: [], hasCrate: false, crateOnOwnShelf: false }
}
