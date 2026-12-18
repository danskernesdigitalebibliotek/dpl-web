import React from "react"

import { Button } from "@/components/shared/button/Button"
import Icon from "@/components/shared/icon/Icon"
import { cn } from "@/lib/helpers/helper.cn"

type TFavoriteButtonProps = {
  // The work the button is for, named in the accessible label.
  title: string
  // The work is on the list: the heart is filled and the button removes it.
  isFavorite?: boolean
  // Not usable right now, e.g. while the list is changed. The button keeps its
  // place in the tab order.
  ariaDisabled?: boolean
  onClick?: () => void
  // Replaces the default size (40px) and sets the placement. The icon is
  // three quarters of the button, so it follows a size class.
  className?: string
}

const FavoriteButton = ({
  title,
  isFavorite = false,
  ariaDisabled,
  onClick,
  className,
}: TFavoriteButtonProps) => {
  return (
    <Button
      variant="icon"
      className={className}
      ariaDisabled={ariaDisabled}
      onClick={onClick}
      ariaLabel={isFavorite ? `Fjern ${title} fra huskeliste` : `Tilføj ${title} til huskeliste`}>
      <Icon className={cn("h-3/4 w-3/4", isFavorite && "fill-current")} name="favorite" />
    </Button>
  )
}

export default FavoriteButton
