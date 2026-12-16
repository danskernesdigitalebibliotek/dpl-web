"use client"

import type { Favorite } from "@danskernesdigitalebibliotek/dpl-service-layer"
import Link from "next/link"
import React from "react"

import { CoverPicture } from "@/components/shared/coverPicture/CoverPicture"
import FavoriteButton from "@/components/shared/favoriteButton/FavoriteButton"
import { cn } from "@/lib/helpers/helper.cn"
import { getCoverAspectRatio } from "@/lib/helpers/helper.cover"

type TFavoritesModalListItemProps = {
  favorite: Favorite
  // The work page the row opens.
  url: string
  // The work is on its way off the list: the row is dimmed and its heart empty.
  grayedOut?: boolean
  onRemove: () => void
}

// One row in the favorites list: the cover, the title and the author open the
// work page, and the heart takes the work off the list.
const FavoritesModalListItem = ({
  favorite,
  url,
  grayedOut = false,
  onRemove,
}: TFavoritesModalListItemProps) => (
  <li className="relative py-8 first:pt-0 last:pb-0 md:py-10">
    <Link
      prefetch={false}
      href={url}
      className={cn(
        `focus-visible flex w-full items-end gap-6 pr-14 text-left transition-opacity
        md:items-center md:gap-8 md:pr-16`,
        grayedOut && "opacity-35"
      )}>
      <div
        className="grid w-24 shrink-0 grid-cols-1 grid-rows-1 md:w-36"
        style={{ aspectRatio: getCoverAspectRatio(favorite.cover) }}>
        <CoverPicture
          covers={favorite.cover}
          alt=""
          className="col-start-1 row-start-1 h-auto w-auto"
        />
      </div>
      <div className="space-y-2">
        <p className="text-typo-heading-5">{favorite.title}</p>
        {favorite.authors.length > 0 && (
          <p className="text-typo-subtitle-sm text-foreground-muted">
            Af {favorite.authors.join(", ")}
          </p>
        )}
      </div>
    </Link>
    <div className="absolute inset-y-0 right-0 flex items-center">
      <FavoriteButton
        title={favorite.title}
        isFavorite={!grayedOut}
        ariaDisabled={grayedOut}
        onClick={onRemove}
        className="h-11 w-11 md:h-12 md:w-12"
      />
    </div>
  </li>
)

export default FavoritesModalListItem
