import { z } from "zod"

import type { WorksByIdQuery } from "../generated/graphql"
import {
  type CatalogueDetails,
  CatalogueDetailsSchema,
  mapCatalogueDetails,
} from "./catalogue-details.mapper"
import { type Cover, CoverSchema } from "./cover"

// A work as the catalogue describes it, with the cover of its best representation.
export type WorkDetails = CatalogueDetails & { cover: Cover }

// zod strips unknown keys, so added FBI fields do not break parsing.
const WorkSchema = CatalogueDetailsSchema.extend({
  manifestations: z.object({ bestRepresentation: z.object({ cover: CoverSchema }) }),
})

const WorksResponseSchema = z.object({
  works: z.array(WorkSchema.nullable()),
})

// Fails to compile when the schema no longer accepts the generated query type.
type _ContractIsAccepted<T extends z.input<typeof WorksResponseSchema> = WorksByIdQuery> = T

/**
 * The details of each work, keyed by the id it was asked for; an id for an
 * unknown work or one without a title is absent. Throws if the answer has
 * another length than the ids.
 */
export function parseAndMapWorksById(raw: unknown, ids: string[]): Map<string, WorkDetails> {
  const { works } = WorksResponseSchema.parse(raw)
  if (works.length !== ids.length) {
    throw new Error(`FBI answered ${works.length} works for ${ids.length} ids`)
  }

  const byId = new Map<string, WorkDetails>()
  works.forEach((work, index) => {
    if (!work) return

    const details = mapCatalogueDetails(work)
    if (details) {
      byId.set(ids[index], { ...details, cover: work.manifestations.bestRepresentation.cover })
    }
  })

  return byId
}
