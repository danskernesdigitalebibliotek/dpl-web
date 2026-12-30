import Link from "next/link"
import React from "react"

import WorkCard, { WorkCardEmpty, WorkCardSkeleton } from "@/components/shared/workCard/WorkCard"
import { TWorkCardMaterialType } from "@/components/shared/workCard/helper"
import { cyKeys } from "@/cypress/support/constants"
import {
  ManifestationSearchPageTeaserFragment,
  WorkTeaserSearchPageFragment,
} from "@/lib/graphql/generated/fbi/graphql"
import { cn } from "@/lib/helpers/helper.cn"
import { displayCreators } from "@/lib/helpers/helper.creators"

export type TWorkTeaserProps = {
  title: string
  creators: WorkTeaserSearchPageFragment["creators"]
  url: string
  cover?: ManifestationSearchPageTeaserFragment["cover"]
  materialTypes: TWorkCardMaterialType[]
  // Shows the card skeleton in place of the card, title and creators.
  isWaiting?: boolean
  ref?: React.Ref<HTMLDivElement>
  className?: string
  captionClassName?: string
  cardClassName?: string
  isWithTilt?: boolean
}

// A work card with title and creators below, linking to `url`. A work with
// any cost-free material type is a "BLÅ" title.
const WorkTeaser = ({
  title,
  creators,
  url,
  cover,
  materialTypes,
  isWaiting = false,
  ref,
  className,
  captionClassName,
  cardClassName,
  isWithTilt = true,
}: TWorkTeaserProps) => {
  // The link and its wrapper stay while waiting: the slider holds on to the
  // slide element, and the wrapper carries the ref.
  return (
    <Link
      prefetch={false}
      aria-label={`Tilgå værket ${title} af ${displayCreators(creators, 1)}`}
      aria-busy={isWaiting}
      className={cn("focus-visible rounded-base block", className)}
      href={url}>
      <div ref={ref} className={cn("block space-y-3 lg:space-y-5", captionClassName)}>
        {isWaiting ? (
          <WorkCardSkeleton />
        ) : (
          <>
            {cover && materialTypes.length ? (
              <WorkCard
                className={cardClassName}
                title={title}
                covers={cover}
                materialTypes={materialTypes}
                isBlueTitle={materialTypes.some(materialType => materialType.isCostFree)}
                isWithTilt={isWithTilt}
              />
            ) : (
              <WorkCardEmpty className={cardClassName} />
            )}
            <div className="space-y-2">
              <p className="text-typo-subtitle-lg break-words" data-cy={cyKeys["work-card-title"]}>
                {title}
              </p>
              <p className="text-typo-body-md opacity-70">{displayCreators(creators, 2)}</p>
            </div>
          </>
        )}
      </div>
    </Link>
  )
}

export default WorkTeaser
