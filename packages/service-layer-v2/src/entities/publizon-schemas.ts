import { z } from "zod"

import type { ApiResult } from "../../publizon/src/generated/model"
import type { SchemaAccepts } from "./contract"

// Schemas and helpers more than one Publizon entity parses with.

// Publizon's contract marks every field optional, so the schemas do too (see
// SchemaAccepts). What an entity cannot do without is required here instead,
// failing the response the way a missing required field fails a Biblio one.
export const required = <T>(value: T | null | undefined, field: string): T => {
  if (value === undefined || value === null) {
    throw new Error(`Publizon answered without ${field}`)
  }
  return value
}

// The envelope every Publizon answer carries, and the whole body of a refusal.
export const ApiResultSchema = z.object({
  code: z.number().optional(),
  message: z.string().nullish(),
})

type _ApiResultContract = SchemaAccepts<typeof ApiResultSchema, ApiResult>
