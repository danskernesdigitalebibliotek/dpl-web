"use client"

import { useInView } from "framer-motion"
import React, { useRef } from "react"

import { getWorkCardMaterialTypes } from "@/components/shared/workCard/helper"
import { usePreferredManifestation } from "@/hooks/usePreferredManifestation"
import { WorkTeaserSearchPageFragment } from "@/lib/graphql/generated/fbi/graphql"
import { isManifestationCostFree } from "@/lib/helpers/helper.costFree"
import { getManifestationTitle } from "@/lib/helpers/helper.manifestation"

import WorkTeaser, { TWorkTeaserProps } from "./WorkTeaser"
import { getWorkTeaserProps } from "./helper"

type TWorkTeaserContainerProps = Pick<
  TWorkTeaserProps,
  "className" | "captionClassName" | "cardClassName" | "isWithTilt"
> & {
  work: WorkTeaserSearchPageFragment
  // Added to the work page url.
  queryParams?: Record<string, number | string>
}

// Feeds the work teaser with the manifestation the work page lands on, and
// with which material types are cost-free. The cover and title are that
// manifestation's, except that the teaser does not know which physical
// editions the kommune can supply. Without a manifestation of the default type the title
// is the work's own.
const WorkTeaserContainer = ({ work, queryParams, ...props }: TWorkTeaserContainerProps) => {
  const { workTitle, creators, url, manifestations, defaultMaterialTypeManifestations } =
    getWorkTeaserProps(work, queryParams)

  const ref = useRef<HTMLDivElement>(null)
  // Starts the lookup a little before the teaser scrolls into view.
  const isInView = useInView(ref, { once: true, margin: "400px" })
  // The same pick as the work page. Every manifestation is asked about in the
  // same lookup, so the icons are settled before the teaser shows.
  const { manifestation, decisions, isWaiting } = usePreferredManifestation(
    defaultMaterialTypeManifestations,
    {
      isEnabled: isInView,
      alsoAskAbout: manifestations,
    }
  )
  const materialTypes = getWorkCardMaterialTypes(manifestations, manifestation =>
    isManifestationCostFree(manifestation, decisions)
  )

  return (
    <WorkTeaser
      ref={ref}
      title={(!isWaiting && getManifestationTitle(manifestation)) || workTitle}
      creators={creators}
      url={url}
      cover={manifestation?.cover}
      materialTypes={materialTypes}
      isWaiting={isWaiting}
      {...props}
    />
  )
}

export default WorkTeaserContainer
