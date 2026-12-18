import React from "react"

import { CoverPicture } from "@/components/shared/coverPicture/CoverPicture"
import type { CoverImagesFragment as Cover } from "@/lib/graphql/generated/fbi/graphql"
import { cn } from "@/lib/helpers/helper.cn"
import { getCoverAspectRatio } from "@/lib/helpers/helper.cover"

type CoverFrameProps = {
  cover: Cover
  // Sets the width; the height follows the cover's aspect ratio.
  className?: string
  style?: React.CSSProperties
}

// A box with the aspect ratio of the cover, which the cover fills.
const CoverFrame = ({ cover, className, style }: CoverFrameProps) => (
  <div
    className={cn("grid grid-cols-1 grid-rows-1", className)}
    style={{ aspectRatio: getCoverAspectRatio(cover), ...style }}>
    <CoverPicture covers={cover} alt="" className="col-start-1 row-start-1 h-auto w-auto" />
  </div>
)

export default CoverFrame
