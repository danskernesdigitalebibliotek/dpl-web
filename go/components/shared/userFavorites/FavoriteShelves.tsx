import Link from "next/link"
import React from "react"

import { Button } from "@/components/shared/button/Button"
import { CoverPicture } from "@/components/shared/coverPicture/CoverPicture"
import { CoverImagesFragment } from "@/lib/graphql/generated/fbi/graphql"
import { cn } from "@/lib/helpers/helper.cn"
import { getCoverAspectRatio } from "@/lib/helpers/helper.cover"

import FavoriteCrate from "./FavoriteCrate"
import ShelfOutline from "./ShelfOutline"
import {
  CRATE_AND_BUTTON_COLUMNS,
  DESKTOP_SHELVES,
  MOBILE_SHELVES,
  TABLET_SHELVES,
  splitIntoShelves,
} from "./helper"
import { SHELF_SPACING } from "./shelfGrid"

export type TFavoriteBook = {
  workId: string
  // The work page.
  url: string
  // Names the work for a screen reader.
  label: string
  cover: CoverImagesFragment
}

export type TShelvesLayout = "mobile" | "tablet" | "desktop"

// What differs between the reols: the grid of a shelf, the room around its books,
// and how much of the last shelf the crate and its button take.
//
// `--cover-scale` is how wide a cover in the crate is next to a book on a shelf.
// The crate measures its covers by it and by `--col`, the width of a column.
const layouts = {
  mobile: {
    shelves: MOBILE_SHELVES,
    row: "grid-cols-3",
    spacing: SHELF_SPACING.mobile,
    measures: "[--cover-scale:1] xs:[--cover-scale:1.1]",
    crateOffset: "",
  },
  tablet: {
    shelves: TABLET_SHELVES,
    row: "grid-cols-4",
    spacing: SHELF_SPACING.tablet,
    measures: "[--cover-scale:0.9]",
    // The crate and its button stand closer to the books: 50px from md, 30px from lg. The
    // wrapper is as much wider as it is pulled out.
    crateOffset: "md:-ml-[50px] md:w-[calc(100%+50px)] lg:-ml-[30px] lg:w-[calc(100%+30px)]",
  },
  desktop: {
    shelves: DESKTOP_SHELVES,
    row: "grid-cols-5",
    spacing: SHELF_SPACING.desktop,
    measures: "[--cover-scale:0.9]",
    crateOffset: "-ml-[30px] w-[calc(100%+30px)]",
  },
} as const

// The width of the crate: the room the button leaves on the narrowest screens, a
// fixed width from the xs breakpoint and up.
const crateMaxWidth =
  "max-w-full xs:max-w-[230px] md:max-w-[210px] lg:max-w-[260px] xl:max-w-[280px]"

// The edge of a shelf, which the books stand on.
export const ShelfEdge = () => (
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

  // The crate and the button open the whole list. The button is the control a
  // keyboard and a screen reader reach; the crate is for the pointer.
  const showAllButton = (className?: string) => (
    <Button size="lg" onClick={onShowAll} ariaLabel={showAllLabel} className={className}>
      Se alle {total}
    </Button>
  )

  const crate = hasCrate && onShowAll && (
    <div className="flex w-full items-center justify-around gap-3 lg:gap-6 2xl:gap-12">
      <button
        type="button"
        tabIndex={-1}
        aria-hidden
        onClick={onShowAll}
        className={cn("w-full min-w-0 cursor-pointer", crateMaxWidth)}>
        <FavoriteCrate
          covers={crateItems.map(item => item.cover)}
          className="aspect-square w-full"
        />
      </button>
      {showAllButton("shrink-0")}
    </div>
  )

  // The button of a list with no crate: it stands where a book would.
  const button = !hasCrate && onShowAll && showAllButton("self-center justify-self-center")

  // The places on the last shelf that neither a book, the crate nor the button takes.
  const emptyPlaces = (books: number) =>
    config.shelves.columns -
    books -
    (hasCrate && onShowAll && !crateOnOwnShelf ? CRATE_AND_BUTTON_COLUMNS : 0) -
    (button ? 1 : 0)

  return (
    <div className={cn("@container space-y-6 md:space-y-12", config.measures)}>
      {shelves.map((shelf, index) => {
        const isLast = index === shelves.length - 1
        return (
          <div key={index}>
            <div className={cn("grid items-end", config.row, config.spacing)}>
              {shelf.map(book => (
                <Link
                  key={book.workId}
                  prefetch={false}
                  href={book.url}
                  aria-label={book.label}
                  style={{ aspectRatio: getCoverAspectRatio(book.cover) }}
                  className="focus-visible grid w-full grid-cols-1 grid-rows-1">
                  <CoverPicture
                    covers={book.cover}
                    alt=""
                    className="col-start-1 row-start-1 h-auto w-auto"
                  />
                </Link>
              ))}
              {isLast && !crateOnOwnShelf && crate && (
                <div className={cn("col-span-2 flex items-end", config.crateOffset)}>{crate}</div>
              )}
              {isLast &&
                Array.from({ length: emptyPlaces(shelf.length) }, (_, place) => (
                  <div key={place} className="flex justify-center">
                    <ShelfOutline className="aspect-5/7 w-11/12" />
                  </div>
                ))}
              {isLast && button}
            </div>
            <ShelfEdge />
          </div>
        )
      })}
      {crateOnOwnShelf && crate && (
        <div>
          <div className={cn("flex items-end", config.spacing)}>{crate}</div>
          <ShelfEdge />
        </div>
      )}
    </div>
  )
}

export default FavoriteShelves
