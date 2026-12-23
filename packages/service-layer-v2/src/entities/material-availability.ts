import { z } from "zod"

import type { HoldingsForBibliographicalRecordLogisticsV1 } from "../../fbs/src/generated/model"
import type { RecordAvailability } from "../types"
import type { SchemaAccepts } from "./contract"

const HoldingsForRecordSchema = z.object({
  recordId: z.string(),
  reservations: z.number().int().nonnegative(),
  // Defaulted, not required: an older FBS adapter omitting it must not fail
  // the whole parse. The default is the permissive answer.
  reservable: z.boolean().catch(true),
  holdings: z.array(
    z.object({
      // Per copy: on the shelf or lent out. Defaulted like `reservable`.
      materials: z.array(z.object({ available: z.boolean().catch(true) })),
    })
  ),
})

const HoldingsResponseSchema = z.array(HoldingsForRecordSchema)

type _HoldingsForBibliographicalRecordLogisticsV1Contract = SchemaAccepts<
  typeof HoldingsResponseSchema,
  HoldingsForBibliographicalRecordLogisticsV1[]
>

export class MaterialAvailability {
  readonly totalCopies: number
  readonly reservationCount: number
  // Per edition, keyed by FAUST. The totals above stay work-wide.
  readonly records: Record<string, RecordAvailability>

  private constructor(parsed: z.infer<typeof HoldingsResponseSchema>) {
    let totalCopies = 0
    let reservationCount = 0
    const records: Record<string, RecordAvailability> = {}

    for (const record of parsed) {
      const materials = record.holdings.flatMap(placement => placement.materials)
      const copies = materials.length
      const availableCopies = materials.filter(material => material.available).length

      totalCopies += copies
      reservationCount += record.reservations
      records[record.recordId] = {
        recordId: record.recordId,
        totalCopies: copies,
        availableCopies,
        reservationCount: record.reservations,
        reservable: record.reservable,
      }
    }

    this.totalCopies = totalCopies
    this.reservationCount = reservationCount
    this.records = records
  }

  static createFromFbsHoldings(fbsResponse: unknown): MaterialAvailability {
    return new MaterialAvailability(HoldingsResponseSchema.parse(fbsResponse))
  }
}
