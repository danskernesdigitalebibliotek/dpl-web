import { z } from "zod"

import type {
  ComplexSearchWithPaginationQuery,
  WorkRecommendationsQuery,
} from "../../fbi/src/generated/graphql"
import type { SchemaAccepts } from "./contract"
import { type WorkId, WorkIdSchema } from "./work"

// zod strips unknown keys, so added FBI fields do not break parsing.
const RecommendResponseSchema = z.object({
  recommend: z.object({ result: z.array(z.object({ work: z.object({ workId: WorkIdSchema }) })) }),
})

const SearchResponseSchema = z.object({
  complexSearch: z.object({
    errorMessage: z.string().nullish(),
    works: z.array(z.object({ workId: WorkIdSchema })),
  }),
})

type _WorkRecommendationsContract = SchemaAccepts<
  typeof RecommendResponseSchema,
  WorkRecommendationsQuery
>
type _ComplexSearchContract = SchemaAccepts<
  typeof SearchResponseSchema,
  ComplexSearchWithPaginationQuery
>

/** FBI's WorkRecommendations answer: the recommended works, best first. */
export const recommendedWorkIdsFromFbi = (fbiResponse: unknown): WorkId[] =>
  RecommendResponseSchema.parse(fbiResponse).recommend.result.map(({ work }) => work.workId)

/** FBI's complexSearchWithPagination answer: the works found, in FBI's order. */
export const searchWorkIdsFromFbi = (fbiResponse: unknown): WorkId[] => {
  const { complexSearch } = SearchResponseSchema.parse(fbiResponse)
  // FBI answers a rejected CQL with 200 and this field, which would otherwise
  // read as "nothing found".
  if (complexSearch.errorMessage) {
    throw new Error(`FBI rejected the search: ${complexSearch.errorMessage}`)
  }
  return complexSearch.works.map(({ workId }) => workId)
}
