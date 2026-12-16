import Link from "next/link"
import React from "react"

import { buttonVariants } from "@/components/shared/button/Button"
import { CoverPicture } from "@/components/shared/coverPicture/CoverPicture"
import { CoverImagesFragment } from "@/lib/graphql/generated/fbi/graphql"
import { cn } from "@/lib/helpers/helper.cn"

import FavoriteCrate from "./FavoriteCrate"
import { DESKTOP_SHELVES, MOBILE_SHELVES, TABLET_SHELVES, splitIntoShelves } from "./helper"

export type TFavoriteBook = {
  workId: string
  // The work page.
  url: string
  // Names the work for a screen reader.
  label: string
  cover: CoverImagesFragment
}

export type TShelvesLayout = "mobile" | "tablet" | "desktop"

// What differs between the reols: the grid of a shelf, the room a book has, and
// how much of the last shelf the crate and its button take.
const layouts = {
  mobile: {
    shelves: MOBILE_SHELVES,
    row: "grid-cols-3 gap-x-2 px-[4%]",
    slot: "max-h-48",
    crate: "aspect-square w-full max-w-40",
    buttonSize: "sm",
  },
  tablet: {
    shelves: TABLET_SHELVES,
    row: "grid-cols-4 gap-x-4 px-[5%]",
    slot: "max-h-70",
    crate: "aspect-square w-full max-w-64",
    buttonSize: "default",
  },
  desktop: {
    shelves: DESKTOP_SHELVES,
    row: "grid-cols-5 gap-x-4 px-[5%]",
    slot: "max-h-70",
    crate: "aspect-square w-full max-w-64",
    buttonSize: "default",
  },
} as const

// The columns of the crate and its button, as classes Tailwind can find.
const columnSpans: Record<number, string> = { 2: "col-span-2", 3: "col-span-3", 4: "col-span-4" }

// The edge of a shelf, which the books stand on.
const ShelfEdge = () => (
  <div className="bg-background dark:bg-background-overlay-solid shadow-shelf h-2.5 w-full" />
)

type TFavoriteShelvesProps = {
  books: TFavoriteBook[]
  // The books on the whole list, not only the fetched ones.
  total: number
  layout: TShelvesLayout
  // Opens the whole list. Without it the crate and the button are left out.
  onShowAll?: () => void
}

const FavoriteShelves = ({ books, total, layout, onShowAll }: TFavoriteShelvesProps) => {
  const config = layouts[layout]
  const { shelves, crateItems, hasCrate, crateOnOwnShelf } = splitIntoShelves(
    books,
    total,
    config.shelves,
    { withButton: Boolean(onShowAll) }
  )
  const showAllLabel = `Se alle ${total} bøger på din liste`
  const pill = cn(
    buttonVariants({ variant: "default", size: config.buttonSize }),
    "uppercase tracking-widest"
  )

  // The crate and its button are one click target.
  const crate = hasCrate && onShowAll && (
    <button
      type="button"
      onClick={onShowAll}
      aria-label={showAllLabel}
      className="focus-visible flex w-full items-center gap-3 text-left lg:gap-6">
      <div className="min-w-0 flex-1">
        <FavoriteCrate covers={crateItems.map(item => item.cover)} className={config.crate} />
      </div>
      <span aria-hidden className={cn(pill, "shrink-0")}>
        Se alle {total}
      </span>
    </button>
  )

  // The button of a list with no crate: it stands where a book would.
  const button = !hasCrate && onShowAll && (
    <button
      type="button"
      onClick={onShowAll}
      aria-label={showAllLabel}
      className={cn(pill, "focus-visible self-center justify-self-center")}>
      Se alle {total}
    </button>
  )

  return (
    <div className="space-y-6 md:space-y-12">
      {shelves.map((shelf, index) => {
        const isLast = index === shelves.length - 1
        return (
          <div key={index}>
            <div className={cn("grid items-end", config.row)}>
              {shelf.map(book => (
                <Link
                  key={book.workId}
                  prefetch={false}
                  href={book.url}
                  aria-label={book.label}
                  className={cn("focus-visible block aspect-5/8 w-full", config.slot)}>
                  <CoverPicture covers={book.cover} alt="" className="items-end" />
                </Link>
              ))}
              {isLast && !crateOnOwnShelf && crate && (
                <div
                  className={cn(
                    "flex items-end",
                    columnSpans[config.shelves.columns - shelf.length]
                  )}>
                  {crate}
                </div>
              )}
              {isLast && button}
            </div>
            <ShelfEdge />
          </div>
        )
      })}
      {crateOnOwnShelf && crate && (
        <div>
          <div className="flex items-end px-[4%]">{crate}</div>
          <ShelfEdge />
        </div>
      )}
    </div>
  )
}

export default FavoriteShelves
