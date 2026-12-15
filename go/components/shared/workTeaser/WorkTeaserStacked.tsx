import React from "react"

import { aspectClassName } from "@/components/shared/workCard/WorkCard"
import { WorkTeaserSearchPageFragment } from "@/lib/graphql/generated/fbi/graphql"
import { cn } from "@/lib/helpers/helper.cn"

import WorkTeaserContainer from "./WorkTeaserContainer"

// A work teaser with two tilted cards behind it.
const WorkTeaserStacked = ({ work }: { work: WorkTeaserSearchPageFragment }) => {
  return (
    <div className="relative">
      <div
        className={cn(
          `rounded-base dark:bg-background-overlay-solid shadow-stacked-card absolute top-0 right-0
          left-0 w-full rotate-3`,
          aspectClassName(false)
        )}
      />
      <div
        className={cn(
          `rounded-base dark:bg-background-overlay-solid shadow-stacked-card absolute top-0 right-0
          left-0 w-full -rotate-3`,
          aspectClassName(false)
        )}
      />
      <WorkTeaserContainer
        key={work.workId}
        work={work}
        variant="stacked"
        className="h-full w-full"
      />
    </div>
  )
}

export default WorkTeaserStacked
