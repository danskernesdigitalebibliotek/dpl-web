"use client"

import {
  canUseFavorites,
  useAddFavorite,
  useFavoriteIds,
  useRemoveFavorite,
  useServiceLayerConfig,
} from "@danskernesdigitalebibliotek/dpl-service-layer"
import React from "react"

import FavoriteButton from "@/components/shared/favoriteButton/FavoriteButton"
import { toast } from "@/components/shared/toaster/Toaster"
import { getFavoriteFailureMessage } from "@/lib/helpers/helper.favorites"
import { openModal } from "@/store/modal.store"

type TFavoriteButtonContainerProps = {
  // The id the favorites list holds: the work's FBI work id.
  workId: string
  title: string
  className?: string
}

// Puts the work on the favorites list, or takes it off when it is already
// there. A user who cannot use the list is asked to log in instead.
const FavoriteButtonContainer = ({ workId, title, className }: TFavoriteButtonContainerProps) => {
  const config = useServiceLayerConfig()
  const mayUseFavorites = canUseFavorites(config)
  const favoriteIds = useFavoriteIds()
  const addFavorite = useAddFavorite()
  const removeFavorite = useRemoveFavorite()

  const isFavorite = favoriteIds.data?.includes(workId) ?? false
  const isChanging = addFavorite.isPending || removeFavorite.isPending
  // Until the list has arrived the heart cannot tell whether a click adds or removes.
  const isReadingList = mayUseFavorites && favoriteIds.isPending

  const handleClick = () => {
    if (isReadingList) {
      return
    }

    if (!mayUseFavorites) {
      openModal("FavoriteLoginModal", { title })
      return
    }

    if (isFavorite) {
      removeFavorite.mutate(workId, {
        onError: () => toast.error(getFavoriteFailureMessage("remove", title)),
      })
      return
    }

    addFavorite.mutate(workId, {
      onError: () => toast.error(getFavoriteFailureMessage("add", title)),
    })
  }

  return (
    <FavoriteButton
      title={title}
      isFavorite={isFavorite}
      ariaDisabled={isChanging}
      onClick={handleClick}
      className={className}
    />
  )
}

export default FavoriteButtonContainer
