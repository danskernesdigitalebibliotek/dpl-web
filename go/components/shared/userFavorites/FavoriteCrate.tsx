import React from "react"

import { CoverPicture } from "@/components/shared/coverPicture/CoverPicture"
import { CoverImagesFragment } from "@/lib/graphql/generated/fbi/graphql"
import { getCoverAspectRatio, getCoverHeightOverWidth } from "@/lib/helpers/helper.cover"

import FavoriteCrateFront from "./FavoriteCrateFront"

// Where each cover stands in the crate, from the back to the front: how far its
// middle is from the crate's middle, as a share of the crate's width, and how
// far its foot is above the crate's bottom, as a share of the crate's height. The
// covers lean in different directions. They stand low, so that the front of the
// crate hides their feet.
const coverSlots = [
  { shift: 7, className: "bottom-[10%] rotate-6" },
  { shift: -7, className: "bottom-[8%] -rotate-6" },
  { shift: 4, className: "bottom-[7%] rotate-2" },
  { shift: 0, className: "bottom-[5%] -rotate-2" },
]

// The covers stand inside the crate's square: their feet are at most 10% above its
// bottom, so they are at most 90% of its height.
const MAX_COVER_SHARE_OF_CRATE = 90

// Every cover in the crate has the same width and its own height. The width is a
// share of what a cover has on a shelf, but no wider than 80% of the crate, where
// the crate keeps its size while the screen grows the stack keeps its look, and no
// wider than lets the tallest cover stand inside the crate. The shelves set
// `--col` and the share, `--cover-scale`.
const coverWidthOf = (tallest: number) =>
  `min(var(--col) * var(--cover-scale), 80%, ${MAX_COVER_SHARE_OF_CRATE / tallest}%)`

// The middle of a cover is `shift` from the crate's middle, but no further than
// leaves the cover inside the crate, with room to spare for its lean, which is
// more the higher the cover is. A crate too narrow for the covers pulls them all
// in towards its middle.
const coverPosition = (
  cover: CoverImagesFragment,
  shift: number,
  tallest: number
): React.CSSProperties => {
  const width = coverWidthOf(tallest)
  return {
    "--limit": `max(0px, calc((100% - ${width}) / 2 - ${width} * ${getCoverHeightOverWidth(cover)} * 0.06))`,
    width,
    aspectRatio: getCoverAspectRatio(cover),
    left: `calc(50% + clamp(-1 * var(--limit), ${shift}%, var(--limit)))`,
  } as React.CSSProperties
}

type TFavoriteCrateProps = {
  // The covers of the books in the crate in the order of the list, at most four.
  // The first stands on top of the stack.
  covers: CoverImagesFragment[]
  // Sets the size; the crate is square.
  className?: string
}

// A crate of covers standing on the shelf. It stands for the books that are
// not on a shelf, and says nothing itself: the label is on what wraps it.
const FavoriteCrate = ({ covers, className = "size-40" }: TFavoriteCrateProps) => {
  // The first cover is in front and the next ones stand behind it, in order.
  const coversInFront = covers.slice(0, coverSlots.length)
  const tallest = Math.max(...coversInFront.map(getCoverHeightOverWidth), 1)
  return (
    <div aria-hidden className={`relative ${className}`}>
      {coversInFront
        .map((cover, rank) => ({ cover, rank, slot: coverSlots[coverSlots.length - 1 - rank] }))
        .reverse()
        .map(({ cover, rank, slot }) => (
          <div
            key={rank}
            style={coverPosition(cover, slot.shift, tallest)}
            className={`absolute origin-bottom -translate-x-1/2 ${slot.className}`}>
            <div
              className="animate-crate-cover-in grid size-full grid-cols-1 grid-rows-1"
              style={{ animationDelay: `${(coversInFront.length - 1 - rank) * 70}ms` }}>
              <CoverPicture
                covers={cover}
                alt=""
                className="col-start-1 row-start-1 h-auto w-auto"
              />
            </div>
          </div>
        ))}
      <div
        className="absolute inset-x-0 bottom-0 aspect-[225/102]
          drop-shadow-[1.7px_3.4px_9px_var(--shadow-2)]">
        <div
          className="from-foreground/40 to-foreground/15 absolute top-[39.2%] left-[32.6%] h-[21.7%]
            w-[34.9%] rounded-full bg-linear-to-b"
        />
        <FavoriteCrateFront className="block size-full" />
        <div className="bg-foreground/35 absolute right-[5.5%] bottom-[12.1%] left-[5.3%] h-px" />
      </div>
    </div>
  )
}

export default FavoriteCrate
