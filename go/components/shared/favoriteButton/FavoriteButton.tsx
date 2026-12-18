import React from "react"

import { Button } from "@/components/shared/button/Button"
import Icon from "@/components/shared/icon/Icon"

type TFavoriteButtonProps = {
  // The work the button is for, named in the accessible label.
  title: string
  // Replaces the default size (40px) and sets the placement. The icon is
  // three quarters of the button, so it follows a size class.
  className?: string
}

const FavoriteButton = ({ title, className }: TFavoriteButtonProps) => {
  return (
    <Button variant="icon" className={className} ariaLabel={`Tilføj ${title} til huskeliste`}>
      <Icon className="h-3/4 w-3/4" name="favorite" />
    </Button>
  )
}

export default FavoriteButton
