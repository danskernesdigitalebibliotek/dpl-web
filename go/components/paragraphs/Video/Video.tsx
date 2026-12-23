"use client"

import VideoEmbed from "@/components/shared/videoEmbed/VideoEmbed"
import type {
  MediaVideotoolFragmentFragment as MediaVideotool,
  GoVideoFragment as Video,
} from "@/lib/graphql/generated/dpl-cms/graphql"

type TVideoProps = {
  title: Video["title"]
  embedVideo: {
    mediaVideotool: MediaVideotool["mediaVideotool"]
    name: MediaVideotool["name"]
    thumbnail?: string | null
  }
}

const Video = (Video: TVideoProps) => {
  const { title, embedVideo } = Video

  return (
    <div className="content-container grid-go gap-paragraph-spacing-inner">
      <div className="col-span-6 w-full lg:col-span-10 lg:col-start-2">
        <h2 className="text-typo-heading-2 text-center">{title}</h2>
      </div>
      <div className="col-span-6 lg:col-span-12">
        <VideoEmbed
          videoUrl={embedVideo?.mediaVideotool}
          thumbnailUrl={embedVideo?.thumbnail}
          title={title}
          aspect="16/9"
        />
      </div>
    </div>
  )
}

export default Video
