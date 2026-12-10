import { z } from "zod"

import type { WorksByIdQuery } from "../generated/graphql"

// How the catalogue describes a work.
export type WorkDetails = {
  title: string
  authors: string[]
}

// zod strips unknown keys, so added FBI fields do not break parsing.
const WorksResponseSchema = z.object({
  works: z.array(
    z
      .object({
        titles: z.object({ full: z.array(z.string()) }),
        creators: z.array(z.object({ display: z.string() })),
      })
      .nullable()
  ),
})

// Fails to compile when the schema no longer accepts the generated query type.
type _ContractIsAccepted<T extends z.input<typeof WorksResponseSchema> = WorksByIdQuery> = T

/**
 * The details of each work at the position of its id; undefined for an unknown
 * work or one without a title. Throws if the answer has another length than
 * the ids.
 */
export function parseAndMapWorksById(raw: unknown, ids: string[]): (WorkDetails | undefined)[] {
  const { works } = WorksResponseSchema.parse(raw)
  if (works.length !== ids.length) {
    throw new Error(`FBI answered ${works.length} works for ${ids.length} ids`)
  }

  return works.map(work => {
    const title = work?.titles.full[0]
    if (!work || !title) return undefined

    return { title, authors: work.creators.map(({ display }) => display) }
  })
}
