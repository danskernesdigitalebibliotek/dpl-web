import { z } from "zod"

import type { FbiRecordFragment } from "../../fbi/src/generated/graphql"
import type { SchemaAccepts } from "./contract"

// Same shapes as react/src/core/utils/types/ids.ts, so ids pass between them.
export type Pid = `${number}-${string}:${string}`

// A record as FBI's workById answer carries it. Parsed as part of the work,
// so it is exported for Work's schema rather than parsed on its own.
export const FbiRecordSchema = z.object({
  pid: z
    .string()
    .regex(/^\d+-[^:]+:.+$/)
    .transform(pid => pid as Pid),
  titles: z.object({ main: z.array(z.string()) }),
  creators: z.array(z.object({ display: z.string() })),
  materialTypes: z.array(z.object({ materialTypeSpecific: z.object({ display: z.string() }) })),
  edition: z
    .object({ publicationYear: z.object({ year: z.number().nullish() }).nullish() })
    .nullish(),
  identifiers: z.array(z.object({ type: z.string(), value: z.string() })),
})

type _FbiRecordContract = SchemaAccepts<typeof FbiRecordSchema, FbiRecordFragment>

/** One edition of a work, e.g. the 2019 paperback or the audiobook. */
export class WorkRecord {
  readonly pid: Pid
  readonly title: string
  readonly creators: readonly string[]
  readonly materialType: string
  readonly publicationYear: number | null
  readonly isbns: readonly string[]

  private constructor(record: z.infer<typeof FbiRecordSchema>) {
    this.pid = record.pid
    this.title = record.titles.main[0] ?? ""
    this.creators = record.creators.map(({ display }) => display)
    this.materialType = record.materialTypes[0]?.materialTypeSpecific.display ?? ""
    this.publicationYear = record.edition?.publicationYear?.year ?? null
    this.isbns = record.identifiers.filter(({ type }) => type === "ISBN").map(({ value }) => value)
  }

  static createFromFbi(record: z.infer<typeof FbiRecordSchema>): WorkRecord {
    return new WorkRecord(record)
  }
}
