import { Factory } from "fishery"

import { ComplexSearchForWorkTeaserQuery } from "@/lib/graphql/generated/fbi/graphql"

import { CombinedWorkFactory } from "./factory-parts/works"

type TParams = {
  hitcount: number
}

export default Factory.define<ComplexSearchForWorkTeaserQuery, TParams>(({ transientParams }) => {
  const { hitcount = 6 } = transientParams

  return {
    complexSearch: {
      hitcount,
      works: CombinedWorkFactory.buildList(hitcount),
    },
  }
})
