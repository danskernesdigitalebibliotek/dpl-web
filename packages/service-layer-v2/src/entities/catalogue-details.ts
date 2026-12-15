import { z } from "zod"

import type {
  CatalogueDetailsByIsbnQuery,
  FbiCatalogueWorkFragment,
} from "../../fbi/src/generated/graphql"
import type { SchemaAccepts } from "./contract"

// zod strips unknown keys, so added FBI fields do not break parsing.
const FbiCatalogueWorkSchema = z.object({
  titles: z.object({ full: z.array(z.string()) }),
  creators: z.array(z.object({ display: z.string() })),
  manifestations: z.object({
    all: z.array(
      z.object({ identifiers: z.array(z.object({ type: z.string(), value: z.string() })) })
    ),
  }),
})

const SearchResponseSchema = z.object({
  complexSearch: z.object({
    errorMessage: z.string().nullish(),
    // CatalogueDetails parses each work itself.
    works: z.array(z.custom<FbiCatalogueWorkFragment>()),
  }),
})

type _FbiCatalogueWorkContract = SchemaAccepts<
  typeof FbiCatalogueWorkSchema,
  FbiCatalogueWorkFragment
>
type _CatalogueDetailsByIsbnContract = SchemaAccepts<
  typeof SearchResponseSchema,
  CatalogueDetailsByIsbnQuery
>

/**
 * How the catalogue describes a material. It exists to correct the fields on
 * the entities the apps already read - see ADR-004.
 */
export class CatalogueDetails {
  private constructor(
    readonly title: string,
    readonly authors: readonly string[],
    private readonly isbns: readonly string[]
  ) {}

  /**
   * A work as FBI's FbiCatalogueWork fragment selects it. Null when it has no
   * title - there is nothing to correct with.
   */
  static createFromFbi(work: FbiCatalogueWorkFragment): CatalogueDetails | null {
    const { titles, creators, manifestations } = FbiCatalogueWorkSchema.parse(work)
    const title = titles.full[0]
    if (!title) return null

    return new CatalogueDetails(
      title,
      creators.map(({ display }) => display),
      manifestations.all
        .flatMap(({ identifiers }) => identifiers)
        .filter(({ type }) => type === "ISBN")
        .map(({ value }) => value)
    )
  }

  /**
   * Catalogue details for each of `isbns` the search found a work for, so a
   * caller looks up by the ISBN it asked about without knowing which
   * manifestation answered. An ISBN the catalogue does not know is absent, as
   * is a work with no title - there is nothing to correct with.
   */
  static createFromFbiSearch(fbiResponse: unknown, isbns: string[]): Map<string, CatalogueDetails> {
    const { complexSearch } = SearchResponseSchema.parse(fbiResponse)
    if (complexSearch.errorMessage) {
      throw new Error(`FBI rejected the catalogue search: ${complexSearch.errorMessage}`)
    }

    const requested = new Set(isbns)
    const byIsbn = new Map<string, CatalogueDetails>()

    for (const work of complexSearch.works) {
      const details = CatalogueDetails.createFromFbi(work)
      // A work is matched through any of its editions, so it answers for
      // whichever of the requested ISBNs it carries.
      details?.isbns.filter(isbn => requested.has(isbn)).forEach(isbn => byIsbn.set(isbn, details))
    }

    return byIsbn
  }
}
