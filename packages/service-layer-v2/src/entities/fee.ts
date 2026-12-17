import { z } from "zod"

import type { FeeV2 } from "../../fbs/src/generated/model"
import type { SchemaAccepts } from "./contract"

const FeeSchema = z.object({
  feeId: z.number().int(),
  amount: z.number(),
  creationDate: z.string(),
  dueDate: z.string().nullish(),
  reasonMessage: z.string(),
  type: z.string(),
  payableByClient: z.boolean(),
  // Absent when the fee's materials no longer exist (closed interlibrary loans).
  materials: z.array(z.unknown()).nullish(),
})

const FeesResponseSchema = z.array(FeeSchema)

type _FeeV2Contract = SchemaAccepts<typeof FeesResponseSchema, FeeV2[]>

export class Fee {
  readonly id: number
  // In the currency of the agency.
  readonly amount: number
  readonly creationDate: string
  readonly dueDate: string | undefined
  // Free text from FBS, in the language of the agency.
  readonly reasonMessage: string
  // "fee" | "compensation" — unrecognized values must be treated as "other".
  readonly type: string
  readonly payableByClient: boolean
  // How many materials the fee covers; 0 when the materials no longer exist
  // (e.g. fees from closed interlibrary loans).
  readonly materialCount: number

  private constructor(f: z.infer<typeof FeeSchema>) {
    this.id = f.feeId
    this.amount = f.amount
    this.creationDate = f.creationDate
    this.dueDate = f.dueDate ?? undefined
    this.reasonMessage = f.reasonMessage
    this.type = f.type
    this.payableByClient = f.payableByClient
    this.materialCount = f.materials?.length ?? 0
  }

  static createFromFbsFees(fbsResponse: unknown): Fee[] {
    return FeesResponseSchema.parse(fbsResponse).map(f => new Fee(f))
  }
}
