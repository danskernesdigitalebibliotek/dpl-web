import { z } from "zod"

export type CatalogueDetails = {
  title: string
  authors: string[]
}

export const CatalogueDetailsSchema = z.object({
  titles: z.object({ full: z.array(z.string()) }),
  creators: z.array(z.object({ display: z.string() })),
})

/** The work's title and authors; undefined for a work with no title. */
export function mapCatalogueDetails(
  work: z.output<typeof CatalogueDetailsSchema>
): CatalogueDetails | undefined {
  const title = work.titles.full[0]
  if (!title) return undefined

  return { title, authors: work.creators.map(({ display }) => display) }
}
