import { z } from "zod"

import type { FbiCoverFragment, GetCoversByPidsQuery } from "../../fbi/src/generated/graphql"
import type { SchemaAccepts } from "./contract"

const url = z
  .object({ url: z.string().nullish() })
  .nullish()
  .transform(size => size?.url || null)

// zod strips unknown keys, so added FBI fields do not break parsing.
const FbiCoverSchema = z.object({
  pid: z.string(),
  cover: z.object({ xSmall: url, small: url, medium: url, large: url }),
})

const CoversResponseSchema = z.object({ manifestations: z.array(FbiCoverSchema.nullable()) })

type _FbiCoverContract = SchemaAccepts<typeof FbiCoverSchema, FbiCoverFragment>
type _GetCoversByPidsContract = SchemaAccepts<typeof CoversResponseSchema, GetCoversByPidsQuery>

/** A record's cover image in each size, null where FBI has none. */
export type Cover = {
  readonly xSmall: string | null
  readonly small: string | null
  readonly medium: string | null
  readonly large: string | null
}

/** Covers by record pid; a pid FBI does not know is absent. */
export type Covers = Readonly<Record<string, Cover>>

// A plain object, not a class or a Map: the cache holds it, and it must
// survive being sent from server to browser.
export const Covers = {
  /** FBI's GetCoversByPids answer. */
  createFromFbi(fbiResponse: unknown): Covers {
    return Object.fromEntries(
      CoversResponseSchema.parse(fbiResponse).manifestations.flatMap(manifestation =>
        manifestation ? [[manifestation.pid, manifestation.cover]] : []
      )
    )
  },
}
