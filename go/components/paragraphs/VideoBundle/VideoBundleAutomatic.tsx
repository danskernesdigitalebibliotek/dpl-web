"use client"

import VideoBundle, { VideoBundleSkeleton } from "@/components/paragraphs/VideoBundle/VideoBundle"
import {
  GoVideoBundleAutomaticFragment,
  MediaVideotoolFragmentFragment,
} from "@/lib/graphql/generated/dpl-cms/graphql"
import { useComplexSearchForWorkTeaserQuery } from "@/lib/graphql/generated/fbi/graphql"
import { useParagraphDataLazyLoading } from "@/lib/helpers/paragraphs"

type VideoBundleAutomaticProps = {
  goVideoTitle: GoVideoBundleAutomaticFragment["goVideoTitle"]
  embedVideo: {
    mediaVideotool: MediaVideotoolFragmentFragment["mediaVideotool"]
    name: MediaVideotoolFragmentFragment["name"]
    thumbnail?: string | null
  }
  cqlSearch: GoVideoBundleAutomaticFragment["cqlSearch"]
  videoAmountOfMaterials: GoVideoBundleAutomaticFragment["videoAmountOfMaterials"]
}

const VideoBundleAutomatic = ({
  goVideoTitle,
  embedVideo,
  cqlSearch,
  videoAmountOfMaterials,
}: VideoBundleAutomaticProps) => {
  const { paragraphRef, paragraphIsInView } = useParagraphDataLazyLoading()
  const { data, isLoading } = useComplexSearchForWorkTeaserQuery(
    {
      cql: cqlSearch?.value || "",
      offset: 0,
      limit: videoAmountOfMaterials,
      filters: {},
    },
    { enabled: !!cqlSearch }
  )

  const showSkeleton = isLoading || !paragraphIsInView

  return (
    <div ref={paragraphRef}>
      {showSkeleton && <VideoBundleSkeleton />}
      {!showSkeleton && (
        <VideoBundle
          works={data?.complexSearch.works}
          title={goVideoTitle}
          videoUrl={embedVideo.mediaVideotool}
          thumbnailUrl={embedVideo.thumbnail}
        />
      )}
    </div>
  )
}

export default VideoBundleAutomatic
