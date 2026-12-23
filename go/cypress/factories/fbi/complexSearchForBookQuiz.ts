import { Factory } from "fishery"

import { ComplexSearchForBookQuizQuery } from "@/lib/graphql/generated/fbi/graphql"

import { CombinedWorkFactory } from "./factory-parts/works"

type TParams = {
  count: number
}

export default Factory.define<ComplexSearchForBookQuizQuery, TParams>(({ transientParams }) => {
  const { count = 10 } = transientParams

  return {
    complexSearch: {
      // Without ages, so FBI's order is kept.
      works: CombinedWorkFactory.buildList(count).map(work => ({
        ...work,
        manifestations: {
          ...work.manifestations,
          all: work.manifestations.all.map(manifestation => ({ ...manifestation, audience: null })),
        },
      })),
    },
  }
})
