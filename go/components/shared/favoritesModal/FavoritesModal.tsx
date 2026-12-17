"use client"

import type { Favorite } from "@danskernesdigitalebibliotek/dpl-service-layer"
import React from "react"

import FavoritesModalListItem from "@/components/shared/favoritesModal/FavoritesModalListItem"
import { useRemoveFavoriteWithUndo } from "@/components/shared/favoritesModal/useRemoveFavoriteWithUndo"
import ModalMaterialList from "@/components/shared/modalMaterialList/ModalMaterialList"
import ResponsiveDialog from "@/components/shared/responsiveDialog/ResponsiveDialog"
import { getFavoriteUrl } from "@/lib/helpers/helper.favorites"

// Data props — `open`/`onClose` come from the DynamicModal host.
export type FavoritesModalProps = {
  // The list as it was when the modal opened. A work the user removes is dimmed
  // while the removal can be undone, and dropped from the modal once it is off
  // the list.
  favorites: Favorite[]
}

// The whole favorites list, where a work can be taken off it. A removal can be
// undone for a short while, see useRemoveFavoriteWithUndo.
const FavoritesModal = ({
  open,
  onClose,
  favorites,
}: FavoritesModalProps & { open: boolean; onClose: () => void }) => {
  const { isMarked, isRemoved, remove, undo } = useRemoveFavoriteWithUndo()
  const shown = favorites.filter(favorite => !isRemoved(favorite.workId))

  return (
    <ResponsiveDialog
      open={open}
      onClose={onClose}
      title={`Bøger, jeg vil huske til senere (${shown.length})`}>
      <ModalMaterialList>
        {shown.map(favorite => (
          <FavoritesModalListItem
            key={favorite.workId}
            favorite={favorite}
            url={getFavoriteUrl(favorite.workId)}
            grayedOut={isMarked(favorite.workId)}
            onRemove={() => remove(favorite.workId, favorite.title)}
            onUndo={() => undo(favorite.workId)}
          />
        ))}
      </ModalMaterialList>
    </ResponsiveDialog>
  )
}

export default FavoritesModal
