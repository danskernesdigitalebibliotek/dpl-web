import { z } from "zod"

import type { List } from "../generated/model"

// zod strips unknown keys, so added fields do not break parsing.
const ListSchema = z.object({
  id: z.string(),
  collections: z.array(z.string()),
})

// Fails to compile when the schema no longer accepts the generated List type.
type _ContractIsAccepted<T extends z.input<typeof ListSchema> = List> = T

/** The work ids on the list, in the order the service answered. */
export function parseAndMapListIds(raw: unknown): string[] {
  return ListSchema.parse(raw).collections
}
