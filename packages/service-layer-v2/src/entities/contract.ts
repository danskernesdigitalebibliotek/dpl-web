import type { z } from "zod"

// Holds a schema to the generated contract of the API it parses: a
// regenerated contract the schema no longer accepts stops compiling at the
// use, not in production.
export type SchemaAccepts<Schema extends z.ZodTypeAny, Contract extends z.input<Schema>> = Contract
