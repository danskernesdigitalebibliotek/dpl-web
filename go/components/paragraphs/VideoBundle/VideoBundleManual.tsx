"use client"

import VideoBundle, { VideoBundleSkeleton } from "@/components/paragraphs/VideoBundle/VideoBundle"
import {
  MediaVideotoolFragmentFragment as MediaVideotool,
  GoVideoBundleManualFragment as ParagraphGoVideoBundleManual,
} from "@/lib/graphql/generated/dpl-cms/graphql"
import { useComplexSearchForWorkTeaserQuery } from "@/lib/graphql/generated/fbi/graphql"
import { useParagraphDataLazyLoading } from "@/lib/helpers/paragraphs"

export type TVideoBundleManualProps = {
  goVideoTitle: ParagraphGoVideoBundleManual["goVideoTitle"]
  embedVideo: {
    mediaVideotool: MediaVideotool["mediaVideotool"]
    name: MediaVideotool["name"]
    thumbnail?: string | null
  }
  videoBundleWorkIds: ParagraphGoVideoBundleManual["videoBundleWorkIds"]
}

const VideoBundleManual = ({
  goVideoTitle,
  embedVideo,
  videoBundleWorkIds,
}: TVideoBundleManualProps) => {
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

export default VideoBundleManual
