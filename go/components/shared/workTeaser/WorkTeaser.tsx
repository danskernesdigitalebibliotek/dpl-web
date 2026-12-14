import Link from "next/link"
import React from "react"

import FavoriteButton from "@/components/shared/favoriteButton/FavoriteButton"
import WorkCard, { WorkCardEmpty, WorkCardSkeleton } from "@/components/shared/workCard/WorkCard"
import { TWorkCardMaterialType } from "@/components/shared/workCard/helper"
import { cyKeys } from "@/cypress/support/constants"
import {
  ManifestationSearchPageTeaserFragment,
  WorkTeaserSearchPageFragment,
} from "@/lib/graphql/generated/fbi/graphql"
import { cn } from "@/lib/helpers/helper.cn"
import { displayCreators } from "@/lib/helpers/helper.creators"

export type TWorkTeaserVariant = "default" | "slider" | "stacked"

export type TWorkTeaserProps = {
  title: string
  creators: WorkTeaserSearchPageFragment["creators"]
  url: string
  cover?: ManifestationSearchPageTeaserFragment["cover"]
  materialTypes: TWorkCardMaterialType[]
  // Shows the card skeleton in place of the card, title and creators.
  isWaiting?: boolean
  ref?: React.Ref<HTMLDivElement>
  // Styles the element around the link and the favorite button.
  variant?: TWorkTeaserVariant
  className?: string
}

type TVariantStyles = {
  card: string
  caption: string
  link: string
  favoriteButton: string
  compact: boolean
  withTilt: boolean
}

const defaultStyles: TVariantStyles = {
  card: "",
  caption: "",
  link: "",
  favoriteButton: "absolute top-3 right-3 size-[24px] md:top-5 md:right-5 md:size-10",
  compact: false,
  withTilt: true,
}

const variantStyles: Record<TWorkTeaserVariant, TVariantStyles> = {
  default: defaultStyles,
  slider: {
    ...defaultStyles,
    card: "dark:bg-background-overlay",
    compact: true,
  },
  stacked: {
    ...defaultStyles,
    card: "bg-background dark:bg-background-overlay-solid shadow-stacked-card",
    caption:
      "pointer-events-auto relative h-auto overflow-visible text-center opacity-100 lg:text-left",
    link: "block h-full w-full",
    favoriteButton: "absolute top-3 right-3 size-[24px] md:top-3 md:right-3 md:size-8",
    withTilt: false,
  },
}

// A work card with a favorite button, title and creators below, linking to
// `url`. A work with any cost-free material type is a "BLÅ" title.
const WorkTeaser = ({
  title,
  creators,
  url,
  cover,
  materialTypes,
  isWaiting = false,
  ref,
  variant = "default",
  className,
}: TWorkTeaserProps) => {
  const styles = variantStyles[variant]

  // The wrapper, the link and the caption stay while waiting: the slider holds
  // on to the slide element, and the caption carries the ref.
  return (
    <div className={cn("relative", className)}>
      <Link
        prefetch={false}
        aria-label={`Tilgå værket ${title} af ${displayCreators(creators, 1)}`}
        aria-busy={isWaiting}
        className={cn(
          "focus-visible outline-accent-foreground focus:outline-offset-2",
          styles.link
        )}
        href={url}>
        <div ref={ref} className={cn("block space-y-3 lg:space-y-5", styles.caption)}>
          {isWaiting ? (
            <WorkCardSkeleton compact={styles.compact} />
          ) : (
            <>
              {cover && materialTypes.length ? (
                <WorkCard
                  className={styles.card}
                  title={title}
                  covers={cover}
                  materialTypes={materialTypes}
                  isBlueTitle={materialTypes.some(materialType => materialType.isCostFree)}
                  isWithTilt={styles.withTilt}
                  compact={styles.compact}
                />
              ) : (
                <WorkCardEmpty className={styles.card} compact={styles.compact} />
              )}
              <div className="space-y-2">
                <p
                  className="text-typo-subtitle-lg break-words"
                  data-cy={cyKeys["work-card-title"]}>
                  {title}
                </p>
                <p className="text-typo-body-md opacity-70">{displayCreators(creators, 2)}</p>
              </div>
            </>
          )}
        </div>
      </Link>
      <FavoriteButton title={title} className={styles.favoriteButton} />
    </div>
  )
}

export default WorkTeaser
