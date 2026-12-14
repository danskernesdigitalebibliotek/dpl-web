import React from "react"

import { WorkTeaserSearchPageFragment } from "@/lib/graphql/generated/fbi/graphql"

import WorkTeaserContainer from "./WorkTeaserContainer"

// A work teaser with two tilted cards behind it.
const WorkTeaserStacked = ({ work }: { work: WorkTeaserSearchPageFragment }) => {
  return (
    <div className="relative">
      <div
        className="rounded-base dark:bg-background-overlay-solid shadow-stacked-card absolute top-0
          right-0 left-0 aspect-5/8 w-full rotate-3"
      />
      <div
        className="rounded-base dark:bg-background-overlay-solid shadow-stacked-card absolute top-0
          right-0 left-0 aspect-5/8 w-full -rotate-3"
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
