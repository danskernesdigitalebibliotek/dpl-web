"use client"

import VideoBundleVertical, {
  VideoBundleVerticalSkeleton,
} from "@/components/paragraphs/VideoBundleVertical/VideoBundleVertical"
import {
  MediaVideotoolVerticalFragmentFragment as MediaVideotoolVertical,
  GoVideoBundleVerticalManualFragment as ParagraphGoVideoBundleVerticalManual,
} from "@/lib/graphql/generated/dpl-cms/graphql"
import { useComplexSearchForWorkTeaserQuery } from "@/lib/graphql/generated/fbi/graphql"
import { useParagraphDataLazyLoading } from "@/lib/helpers/paragraphs"

export type TVideoBundleVerticalManualProps = {
  goVideoTitle: ParagraphGoVideoBundleVerticalManual["goVideoTitle"]
  embedVideo: {
    mediaVideotoolVertical: MediaVideotoolVertical["mediaVideotoolVertical"]
    name: MediaVideotoolVertical["name"]
    thumbnail?: string | null
  }
  videoBundleWorkIds: ParagraphGoVideoBundleVerticalManual["videoBundleWorkIds"]
}

const VideoBundleVerticalManual = ({
  goVideoTitle,
  embedVideo,
  videoBundleWorkIds,
}: TVideoBundleVerticalManualProps) => {
  const { paragraphRef, paragraphIsInView } = useParagraphDataLazyLoading()
  const { data, isLoading } = useComplexSearchForWorkTeaserQuery(
    {
      cql: videoBundleWorkIds?.map(id => `workId=${id.work_id}`).join(" OR ") || "",
      offset: 0,
      limit: 100,
      filters: {},
    },
    { enabled: paragraphIsInView && !!videoBundleWorkIds }
  )

  const showSkeleton = isLoading || !paragraphIsInView

  return (
    <div ref={paragraphRef}>
      {showSkeleton && <VideoBundleVerticalSkeleton />}
      {!showSkeleton && (
        <VideoBundleVertical
          works={data?.complexSearch.works}
          title={goVideoTitle}
          videoUrl={embedVideo.mediaVideotoolVertical}
          thumbnailUrl={embedVideo.thumbnail}
        />
      )}
    </div>
  )
}

export default VideoBundleVerticalManual
