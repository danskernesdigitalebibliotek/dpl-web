import { z } from "zod"

import type {
  ComplexSearchWithPaginationQuery,
  FbiRecordFragment,
  FbiWorkFragment,
  FbiWorkSummaryFragment,
  WorkByIdQuery,
} from "../../fbi/src/generated/graphql"
import type { SchemaAccepts } from "./contract"
import { WorkRecord } from "./work-record"

// Same shape as react/src/core/utils/types/ids.ts, so ids pass between them.
export type WorkId = `work-of:${number}-${string}:${string}`

// zod strips unknown keys, so added FBI fields do not break parsing.
const FbiWorkSummarySchema = z.object({
  workId: z
    .string()
    .regex(/^work-of:\d+-[^:]+:.+$/)
    .transform(id => id as WorkId),
  titles: z.object({ full: z.array(z.string()) }),
  creators: z.array(z.object({ display: z.string() })),
})

const FbiWorkSchema = FbiWorkSummarySchema.extend({
  titles: z.object({ full: z.array(z.string()), original: z.array(z.string()).nullish() }),
  abstract: z.array(z.string()).nullish(),
  genreAndForm: z.array(z.string()),
  workYear: z.object({ year: z.number().nullish() }).nullish(),
  // WorkRecord parses each record itself.
  manifestations: z.object({ all: z.array(z.custom<FbiRecordFragment>()) }),
})

// Work parses the work itself; a missing one is not an answer at all.
const WorkByIdResponseSchema = z.object({
  work: z.custom<FbiWorkFragment>(work => work !== undefined).nullable(),
})

// WorkSummary parses each work itself.
const SearchResponseSchema = z.object({
  complexSearch: z.object({
    errorMessage: z.string().nullish(),
    works: z.array(z.custom<FbiWorkSummaryFragment>()),
  }),
})

type _ComplexSearchContract = SchemaAccepts<
  typeof SearchResponseSchema,
  ComplexSearchWithPaginationQuery
>
type _FbiWorkSummaryContract = SchemaAccepts<typeof FbiWorkSummarySchema, FbiWorkSummaryFragment>
type _FbiWorkContract = SchemaAccepts<typeof FbiWorkSchema, FbiWorkFragment>
type _WorkByIdContract = SchemaAccepts<typeof WorkByIdResponseSchema, WorkByIdQuery>

/**
 * What a list of works shows of a work, e.g. a search result. Every Work is
 * one too, so code that only shows a work takes a WorkSummary.
 */
export class WorkSummary {
  readonly id: WorkId
  readonly title: string
  readonly creators: readonly string[]

  protected constructor(work: z.output<typeof FbiWorkSummarySchema>) {
    this.id = work.workId
    this.title = work.titles.full[0] ?? ""
    this.creators = work.creators.map(({ display }) => display)
  }

  /** A work as FBI's FbiWorkSummary fragment selects it. */
  static createFromFbi(work: FbiWorkSummaryFragment): WorkSummary {
    return new WorkSummary(FbiWorkSummarySchema.parse(work))
  }

  /** FBI's complexSearchWithPagination answer: the works found, in FBI's order. */
  static createFromFbiSearch(fbiResponse: unknown): WorkSummary[] {
    const { complexSearch } = SearchResponseSchema.parse(fbiResponse)
    if (complexSearch.errorMessage) {
      throw new Error(`FBI rejected the search: ${complexSearch.errorMessage}`)
    }
    return complexSearch.works.map(work => WorkSummary.createFromFbi(work))
  }

  get primaryCreator(): string | null {
    return this.creators[0] ?? null
  }
}

/** The creative work itself, across all its records (editions and formats). */
export class Work extends WorkSummary {
  readonly originalTitle: string | null
  readonly abstract: string | null
  readonly genreAndForm: readonly string[]
  readonly firstPublishedYear: number | null
  readonly records: readonly WorkRecord[]

  private constructor(work: z.output<typeof FbiWorkSchema>) {
    super(work)
    // Every work in the catalogue exists because some record does.
    if (work.manifestations.all.length === 0) {
      throw new Error(`Work ${work.workId} has no records`)
    }
    this.originalTitle = work.titles.original?.[0] ?? null
    this.abstract = work.abstract?.join(" ") || null
    this.genreAndForm = work.genreAndForm
    this.firstPublishedYear = work.workYear?.year ?? null
    this.records = work.manifestations.all.map((record, index) => {
      try {
        return WorkRecord.createFromFbi(record)
      } catch (cause) {
        // The record's own error only names the field, not which work it is in.
        throw new Error(`Work ${work.workId}: record ${index} does not parse`, { cause })
      }
    })
  }

  /** A work as FBI's FbiWork fragment selects it. */
  static createFromFbi(work: FbiWorkFragment): Work {
    return new Work(FbiWorkSchema.parse(work))
  }

  /** FBI's workById answer. Null when FBI knows no work by that id. */
  static createFromFbiWorkById(fbiResponse: unknown): Work | null {
    const { work } = WorkByIdResponseSchema.parse(fbiResponse)
    return work ? Work.createFromFbi(work) : null
  }
}
