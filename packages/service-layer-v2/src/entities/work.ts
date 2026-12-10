import { z } from "zod"

import type { WorkByIdQuery } from "../../fbi/src/generated/graphql"
import type { SchemaAccepts } from "./contract"
import { FbiRecordSchema, WorkRecord } from "./work-record"

// Same shape as react/src/core/utils/types/ids.ts, so ids pass between them.
export type WorkId = `work-of:${number}-${string}:${string}`

// zod strips unknown keys, so added FBI fields do not break parsing.
const WorkByIdResponseSchema = z.object({
  work: z
    .object({
      workId: z
        .string()
        .regex(/^work-of:\d+-[^:]+:.+$/)
        .transform(id => id as WorkId),
      titles: z.object({
        full: z.array(z.string()),
        original: z.array(z.string()).nullish(),
        titlePlusLanguage: z.string().nullish(),
      }),
      abstract: z.array(z.string()).nullish(),
      creators: z.array(z.object({ display: z.string() })),
      genreAndForm: z.array(z.string()),
      materialTypes: z.array(z.object({ materialTypeGeneral: z.object({ code: z.string() }) })),
      workYear: z.object({ year: z.number().nullish() }).nullish(),
      manifestations: z.object({ all: z.array(FbiRecordSchema) }),
    })
    .nullable(),
})

type _WorkByIdContract = SchemaAccepts<typeof WorkByIdResponseSchema, WorkByIdQuery>

type FbiWork = NonNullable<z.infer<typeof WorkByIdResponseSchema>["work"]>

/** Which catalogue the work was found in: the library's own, or the national one. */
export type Catalogue = "local" | "global"

// A film's or series' full title already names its season, disc or episodes;
// for anything else a non-Danish work's title gets its language, e.g.
// "My Title (engelsk)", which FBI only sets for non-Danish works.
const displayTitle = (work: FbiWork): string => {
  const full = work.titles.full.join(", ") || null
  const original = work.titles.original?.join(", ") || null
  const isFilmOrTvSeries = work.materialTypes.some(({ materialTypeGeneral: { code } }) =>
    ["FILMS", "TV_SERIES"].includes(code)
  )
  if (isFilmOrTvSeries) return full ?? original ?? ""
  return work.titles.titlePlusLanguage || full || original || ""
}

/** The creative work itself, across all its records (editions and formats). */
export class Work {
  readonly id: WorkId
  readonly catalogue: Catalogue
  /** The title to show, "" when FBI has none. */
  readonly title: string
  readonly originalTitle: string | null
  readonly abstract: string | null
  readonly creators: readonly string[]
  readonly genreAndForm: readonly string[]
  readonly firstPublishedYear: number | null
  readonly records: readonly WorkRecord[]

  private constructor(work: FbiWork, catalogue: Catalogue) {
    // Every work in the catalogue exists because some record does.
    if (work.manifestations.all.length === 0) {
      throw new Error(`Work ${work.workId} has no records`)
    }
    this.id = work.workId
    this.catalogue = catalogue
    this.title = displayTitle(work)
    this.originalTitle = work.titles.original?.[0] ?? null
    this.abstract = work.abstract?.join(" ") || null
    this.creators = work.creators.map(({ display }) => display)
    this.genreAndForm = work.genreAndForm
    this.firstPublishedYear = work.workYear?.year ?? null
    this.records = work.manifestations.all.map(WorkRecord.createFromFbi)
  }

  /** FBI's workById answer. Null when FBI knows no work by that id. */
  static createFromFbi(fbiResponse: unknown, catalogue: Catalogue = "local"): Work | null {
    const { work } = WorkByIdResponseSchema.parse(fbiResponse)
    return work ? new Work(work, catalogue) : null
  }

  get primaryCreator(): string | null {
    return this.creators[0] ?? null
  }
}
