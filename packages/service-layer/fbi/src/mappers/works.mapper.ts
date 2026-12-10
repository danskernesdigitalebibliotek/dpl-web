import { z } from "zod"

import type { WorksByIdQuery } from "../generated/graphql"
import {
  type CatalogueDetails,
  CatalogueDetailsSchema,
  mapCatalogueDetails,
} from "./catalogue-details.mapper"

// zod strips unknown keys, so added FBI fields do not break parsing.
const WorksResponseSchema = z.object({
  works: z.array(CatalogueDetailsSchema.nullable()),
})

// Fails to compile when the schema no longer accepts the generated query type.
type _ContractIsAccepted<T extends z.input<typeof WorksResponseSchema> = WorksByIdQuery> = T

/**
 * The details of each work, keyed by the id it was asked for; an id for an
 * unknown work or one without a title is absent. Throws if the answer has
 * another length than the ids.
 */
export function parseAndMapWorksById(raw: unknown, ids: string[]): Map<string, CatalogueDetails> {
  const { works } = WorksResponseSchema.parse(raw)
  if (works.length !== ids.length) {
    throw new Error(`FBI answered ${works.length} works for ${ids.length} ids`)
  }

  const byId = new Map<string, CatalogueDetails>()
  works.forEach((work, index) => {
    const details = work && mapCatalogueDetails(work)
    if (details) byId.set(ids[index], details)
  })

  return byId
}
