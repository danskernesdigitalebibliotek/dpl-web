import React from "react"

import { cn } from "@/lib/helpers/helper.cn"

// The outline of a book that is not there: it marks where a book can stand on the shelf.
const ShelfOutline = ({ className }: { className?: string }) => (
  <div
    aria-hidden
    data-testid="shelf-outline"
    className={cn("border-foreground rounded-sm border border-dashed opacity-35", className)}
  />
)

export default ShelfOutline
