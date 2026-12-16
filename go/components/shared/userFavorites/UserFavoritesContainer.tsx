"use client"

import { useFavorites } from "@danskernesdigitalebibliotek/dpl-service-layer"
import React from "react"

import { resolveUrl } from "@/lib/helpers/helper.routes"

import UserFavorites, { UserFavoritesError, UserFavoritesSkeleton } from "./UserFavorites"
import { BOOKS_NEEDED } from "./helper"

// Fetches the user's favorites and shows them on shelves.
const UserFavoritesContainer = () => {
  const { data, isPending, isError } = useFavorites(BOOKS_NEEDED)

  if (isError) return <UserFavoritesError />
  if (isPending) return <UserFavoritesSkeleton />

  const books = data.favorites.map(({ workId, title, authors, cover }) => ({
    workId,
    url: resolveUrl({ routeParams: { work: "work", wid: workId } }),
    label: authors[0] ? `Tilgå værket ${title} af ${authors[0]}` : `Tilgå værket ${title}`,
    cover,
  }))

  // The whole list will open in a modal of its own, which is not built yet.
  return <UserFavorites books={books} total={data.total} onShowAll={() => {}} />
}

export default UserFavoritesContainer
