"use client"

import type { Favorite } from "@danskernesdigitalebibliotek/dpl-service-layer"
import React from "react"

import FavoritesModalListItem from "@/components/shared/favoritesModal/FavoritesModalListItem"
import { useRemoveFavoriteWithUndo } from "@/components/shared/favoritesModal/useRemoveFavoriteWithUndo"
import ModalMaterialList from "@/components/shared/modalMaterialList/ModalMaterialList"
import ResponsiveDialog from "@/components/shared/responsiveDialog/ResponsiveDialog"
import { resolveUrl } from "@/lib/helpers/helper.routes"

// Data props — `open`/`onClose` come from the DynamicModal host.
export type FavoritesModalProps = {
  // The list as it was when the modal opened. A work the user removes stays in it,
  // dimmed, until the modal closes.
  favorites: Favorite[]
}

// The whole favorites list, where a work can be taken off it. A removal can be
// undone for a short while, see useRemoveFavoriteWithUndo.
const FavoritesModal = ({
  open,
  onClose,
  favorites,
}: FavoritesModalProps & { open: boolean; onClose: () => void }) => {
  const { isMarked, removedCount, remove } = useRemoveFavoriteWithUndo()

  return (
    <ResponsiveDialog
      open={open}
      onClose={onClose}
      title={`Bøger, jeg vil huske til senere (${favorites.length - removedCount})`}>
      <ModalMaterialList>
        {favorites.map(favorite => (
          <FavoritesModalListItem
            key={favorite.workId}
            favorite={favorite}
            url={resolveUrl({ routeParams: { work: "work", wid: favorite.workId } })}
            grayedOut={isMarked(favorite.workId)}
            onRemove={() => remove(favorite.workId, favorite.title)}
          />
        ))}
      </ModalMaterialList>
    </ResponsiveDialog>
  )
}

export default FavoritesModal
