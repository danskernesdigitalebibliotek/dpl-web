import { z } from "zod"

import type { HoldingsForBibliographicalRecordLogisticsV1 } from "../../fbs/src/generated/model"
import type { SchemaAccepts } from "./contract"

const TitledSchema = z.object({ title: z.string() }).nullish()

const HoldingsResponseSchema = z.array(
  z.object({
    recordId: z.string(),
    reservations: z.number().int().nonnegative(),
    // Defaulted like MaterialAvailability's: an older FBS adapter omitting it
    // must not fail the whole parse.
    reservable: z.boolean().catch(true),
    holdings: z.array(
      z.object({
        branch: z.object({ branchId: z.string(), title: z.string() }),
        lmsPlacement: z
          .object({ department: TitledSchema, location: TitledSchema, sublocation: TitledSchema })
          .nullish(),
        logisticsPlacement: z.array(z.string()).nullish(),
        materials: z.array(
          z.object({
            itemNumber: z.string(),
            available: z.boolean().catch(true),
            materialGroup: z.object({ name: z.string() }).nullish(),
            periodical: z
              .object({
                volume: z.string().nullish(),
                volumeNumber: z.string().nullish(),
                volumeYear: z.string().nullish(),
                displayText: z.string().nullish(),
              })
              .nullish(),
          })
        ),
      })
    ),
  })
)

type _HoldingsForBibliographicalRecordLogisticsV1Contract = SchemaAccepts<
  typeof HoldingsResponseSchema,
  HoldingsForBibliographicalRecordLogisticsV1[]
>

type FbsRecordHoldings = z.infer<typeof HoldingsResponseSchema>[number]
type FbsBranchHoldings = FbsRecordHoldings["holdings"][number]
type FbsMaterial = FbsBranchHoldings["materials"][number]

export type HoldingsMaterial = {
  itemNumber: string
  available: boolean
  materialGroupName: string | null
  periodical: {
    volume: string | null
    volumeNumber: string | null
    volumeYear: string | null
    displayText: string | null
  } | null
}

export type BranchHoldings = {
  branchId: string
  title: string
  department: string | null
  location: string | null
  sublocation: string | null
  // As FBS sends it; which parts to show is the consumer's call.
  logisticsPlacement: readonly string[]
  materials: readonly HoldingsMaterial[]
}

export type RecordHoldings = {
  recordId: string
  reservations: number
  reservable: boolean
  branches: readonly BranchHoldings[]
}

const toMaterial = ({ itemNumber, available, materialGroup, periodical }: FbsMaterial) => ({
  itemNumber,
  available,
  materialGroupName: materialGroup?.name ?? null,
  periodical: periodical
    ? {
        volume: periodical.volume ?? null,
        volumeNumber: periodical.volumeNumber ?? null,
        volumeYear: periodical.volumeYear ?? null,
        displayText: periodical.displayText ?? null,
      }
    : null,
})

const toBranch = (holding: FbsBranchHoldings): BranchHoldings => ({
  branchId: holding.branch.branchId,
  title: holding.branch.title,
  department: holding.lmsPlacement?.department?.title ?? null,
  location: holding.lmsPlacement?.location?.title ?? null,
  sublocation: holding.lmsPlacement?.sublocation?.title ?? null,
  logisticsPlacement: holding.logisticsPlacement ?? [],
  materials: holding.materials.map(toMaterial),
})

export class Holdings {
  // Pair with records by recordId (see get), not by position.
  readonly records: readonly RecordHoldings[]

  private constructor(records: readonly RecordHoldings[]) {
    this.records = records
  }

  get(recordId: string): RecordHoldings | undefined {
    return this.records.find(record => record.recordId === recordId)
  }

  static createFromFbs(fbsResponse: unknown): Holdings {
    return new Holdings(
      HoldingsResponseSchema.parse(fbsResponse).map(record => ({
        recordId: record.recordId,
        reservations: record.reservations,
        reservable: record.reservable,
        branches: record.holdings.map(toBranch),
      }))
    )
  }
}
