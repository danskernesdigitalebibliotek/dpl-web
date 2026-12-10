import { z } from "zod"

import type { AvailabilityV3 } from "../../fbs/src/generated/model"
import type { SchemaAccepts } from "./contract"

const AvailabilityResponseSchema = z.array(
  z.object({
    recordId: z.string(),
    available: z.boolean(),
    reservable: z.boolean(),
    reservations: z.number().int().nonnegative(),
  })
)

type _AvailabilityV3Contract = SchemaAccepts<typeof AvailabilityResponseSchema, AvailabilityV3[]>

export type RecordAvailabilityStatus = z.infer<typeof AvailabilityResponseSchema>[number]

export class RecordsAvailability {
  // In the order FBS answered.
  readonly records: readonly RecordAvailabilityStatus[]

  private constructor(records: readonly RecordAvailabilityStatus[]) {
    this.records = records
  }

  get(recordId: string): RecordAvailabilityStatus | undefined {
    return this.records.find(record => record.recordId === recordId)
  }

  static createFromFbs(fbsResponse: unknown): RecordsAvailability {
    return new RecordsAvailability(AvailabilityResponseSchema.parse(fbsResponse))
  }
}
