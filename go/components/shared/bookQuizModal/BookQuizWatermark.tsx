import React from "react"

import { cn } from "@/lib/helpers/helper.cn"

type TBookQuizWatermarkProps = {
  className: string
}

// A large shape behind the content, coloured by --quiz-shape. The parent needs
// `isolate`. A mask, not Icon, as SVGR drops the viewBox.
const BookQuizWatermark = ({ className }: TBookQuizWatermarkProps) => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
    <div
      className={cn(
        `absolute aspect-[196/198] -rotate-12 bg-(--quiz-shape)
        mask-[url(/icons/abstract-shape.svg)] mask-contain mask-no-repeat`,
        className
      )}
    />
  </div>
)

export default BookQuizWatermark
