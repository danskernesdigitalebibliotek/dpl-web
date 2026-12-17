"use client"

import type { Favorite } from "@danskernesdigitalebibliotek/dpl-service-layer"
import Link from "next/link"
import React from "react"

import CoverFrame from "@/components/shared/coverFrame/CoverFrame"
import FavoriteButton from "@/components/shared/favoriteButton/FavoriteButton"
import { cn } from "@/lib/helpers/helper.cn"

type TFavoritesModalListItemProps = {
  favorite: Favorite
  // The work page the row opens.
  url: string
  // The work is on its way off the list: the row is dimmed and its heart empty.
  grayedOut?: boolean
  onRemove: () => void
  // The heart of a work on its way off the list keeps it on the list.
  onUndo: () => void
}

// One row in the favorites list: the cover, the title and the author open the
// work page, and the heart takes the work off the list, or, while the work is
// on its way off, keeps it on the list.
const FavoritesModalListItem = ({
  favorite,
  url,
  grayedOut = false,
  onRemove,
  onUndo,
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
      <CoverFrame cover={favorite.cover} className="w-24 shrink-0 md:w-36" />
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
        onClick={grayedOut ? onUndo : onRemove}
        className="h-11 w-11 md:h-12 md:w-12"
      />
    </div>
  </li>
)

export default FavoritesModalListItem
