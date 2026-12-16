"use client"

import { useFavorites } from "@danskernesdigitalebibliotek/dpl-service-layer"
import React, { useContext } from "react"

import { adultSiteUrl } from "@/lib/helpers/helper.adult-site"
import { resolveUrl } from "@/lib/helpers/helper.routes"
import { DplCmsConfigContext } from "@/lib/providers/DplCmsConfigContextProvider"

import UserFavorites, { UserFavoritesError, UserFavoritesSkeleton } from "./UserFavorites"
import { BOOKS_NEEDED } from "./helper"

// Fetches the user's favorites and shows the first of them on shelves. The
// books GO does not know are on the library's adult site.
const UserFavoritesContainer = () => {
  const dplCmsConfig = useContext(DplCmsConfigContext)
  const { data, isPending, isError } = useFavorites()

  if (isError) return <UserFavoritesError />
  if (isPending) return <UserFavoritesSkeleton />

  const books = data.favorites.slice(0, BOOKS_NEEDED).map(({ workId, title, authors, cover }) => ({
    workId,
    url: resolveUrl({ routeParams: { work: "work", wid: workId } }),
    label: authors[0] ? `Tilgå værket ${title} af ${authors[0]}` : `Tilgå værket ${title}`,
    cover,
  }))

  // The whole list will open in a modal of its own, which is not built yet. Until then
  // the crate and the button open nothing.
  return (
    <UserFavorites
      books={books}
      total={data.favorites.length}
      unavailable={data.unavailable}
      adultSiteFavoritesUrl={adultSiteUrl(dplCmsConfig?.libraryInfo?.baseURL, "/user/me/favorites")}
      onShowAll={() => {}}
    />
  )
}

export default UserFavoritesContainer
