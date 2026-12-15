import React from "react"

import { Button, ButtonProps } from "@/components/shared/button/Button"
import { cn } from "@/lib/helpers/helper.cn"

// The width of an action in the work page's third column; the favorite button
// sits in a box of the same width.
export const workPageActionWidth = "w-full lg:max-w-80 lg:min-w-72"

// The room above the cover for the favorite button on small screens, shared
// with the loading state so the page does not move when the content arrives.
export const workPageFavoriteRowSpace = "pt-11.5 lg:pt-0"

// Props spread as one object to keep ButtonProps' asChild/ariaDisabled union
// intact. `size` is set after the spread and cannot be overridden.
function WorkPageButton({ className, dataCy, ...props }: ButtonProps) {
  return (
    <Button
      {...props}
      size="lg"
      className={cn(workPageActionWidth, className)}
      // eslint-disable-next-line no-restricted-syntax
      data-cy={dataCy}
    />
  )
}

export default WorkPageButton
