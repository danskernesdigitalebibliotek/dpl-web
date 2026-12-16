import React from "react"

import { CoverImagesFragment } from "@/lib/graphql/generated/fbi/graphql"

// Where each cover stands in the crate, as a share of the crate's width and
// height. The covers lean in different directions and the last one is in front.
const coverSlots = [
  "top-[41.7%] left-[67.4%] h-[74.7%] w-[50%] rotate-12",
  "top-[38.3%] left-[32.4%] h-[74.3%] w-[50%] -rotate-10",
  "top-[45.8%] left-[62.3%] h-[75%] w-[50%] rotate-3",
  "top-[49.9%] left-[48.9%] h-[73.3%] w-[53.3%] -rotate-3",
]

const coverUrl = (cover: CoverImagesFragment) =>
  cover.medium?.url ?? cover.small?.url ?? cover.large?.url ?? cover.thumbnail ?? undefined

type TFavoriteCrateProps = {
  // The covers of the books in the crate, at most four.
  covers: CoverImagesFragment[]
  // Sets the size; the crate is square.
  className?: string
}

// A crate of covers standing on the shelf. It stands for the books that are
// not on a shelf, and says nothing itself: the label is on what wraps it.
const FavoriteCrate = ({ covers, className = "size-40" }: TFavoriteCrateProps) => (
  <div aria-hidden className={`relative ${className}`}>
    {covers.slice(0, coverSlots.length).map((cover, index) => {
      const url = coverUrl(cover)
      return (
        url && (
          <div
            key={index}
            className={`absolute -translate-x-1/2 -translate-y-1/2 ${coverSlots[index]}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url}
              alt=""
              loading="lazy"
              className="shadow-stacked-card size-full rounded-xs object-cover"
            />
          </div>
        )
      )
    })}
    <div
      className="absolute top-[60%] left-[6%] h-[40%] w-[88%] overflow-hidden rounded-t-md
        rounded-b-xl">
      <div
        className="absolute top-[39.2%] left-[32.6%] h-[21.7%] w-[34.9%] rounded-full bg-linear-to-b
          from-[#0b271861] to-[#0b271824]"
      />
      <div className="absolute inset-[-14.17%_-8.71%_-20.83%_-7.2%]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/favorite-crate-front.svg" alt="" className="block size-full max-w-none" />
      </div>
      <div className="absolute right-[5.5%] bottom-[12.1%] left-[5.3%] h-px bg-[#9fa49e]" />
    </div>
  </div>
)

export default FavoriteCrate
