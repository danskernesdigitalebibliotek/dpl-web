import { z } from "zod"

import type { WorkByIdQuery } from "../../fbi/src/generated/graphql"
import type { SchemaAccepts } from "./contract"
import {
  FbiRecordSchema,
  type Language,
  LanguageSchema,
  type Pid,
  PidSchema,
  WorkRecord,
  list,
} from "./work-record"

// Same shape as react/src/core/utils/types/ids.ts, so ids pass between them.
export type WorkId = `work-of:${number}-${string}:${string}`

export const WorkIdSchema = z
  .string()
  .regex(/^work-of:\d+-[^:]+:.+$/)
  .transform(id => id as WorkId)

const codeAndName = z
  .object({ code: z.string(), display: z.string() })
  .nullish()
  .transform(value => (value ? { code: value.code, name: value.display } : null))

const displays = list(z.object({ display: z.string() }))

// zod strips unknown keys, so added FBI fields do not break parsing.
const WorkByIdResponseSchema = z.object({
  work: z
    .object({
      workId: WorkIdSchema,
      titles: z.object({
        full: list(z.string()),
        original: list(z.string()),
        titlePlusLanguage: z.string().nullish(),
      }),
      abstract: list(z.string()),
      creators: displays,
      genreAndForm: list(z.string()),
      materialTypes: list(z.object({ materialTypeGeneral: z.object({ code: z.string() }) })),
      workYear: z.object({ year: z.number().nullish() }).nullish(),
      series: list(
        z.object({
          seriesId: z.string().nullish(),
          title: z.string(),
          numberInSeries: z.string().nullish(),
          isPopular: z.boolean().nullish(),
          readThisFirst: z.boolean().nullish(),
          readThisWhenever: z.boolean().nullish(),
          members: list(
            z.object({
              numberInSeries: z.string().nullish(),
              work: z.object({
                workId: WorkIdSchema,
                titles: z.object({ main: list(z.string()) }),
              }),
            })
          ),
        })
      ),
      mainLanguages: list(LanguageSchema),
      subjects: z.object({ all: displays, dbcVerified: displays }).nullish(),
      fictionNonfiction: codeAndName,
      dk5MainEntry: codeAndName,
      relations: z
        .object({
          hasReview: list(z.object({ pid: PidSchema })),
          hasAdaptation: list(
            z.object({
              ownerWork: z.object({
                workId: WorkIdSchema,
                workTypes: list(z.string()),
                titles: z.object({ main: list(z.string()) }),
              }),
            })
          ),
        })
        .nullish(),
      manifestations: z.object({
        all: z.array(FbiRecordSchema),
        latest: z.object({ pid: z.string() }).nullish(),
        bestRepresentation: z.object({ pid: z.string() }).nullish(),
      }),
    })
    .nullable(),
})

type _WorkByIdContract = SchemaAccepts<typeof WorkByIdResponseSchema, WorkByIdQuery>

type FbiWork = NonNullable<z.infer<typeof WorkByIdResponseSchema>["work"]>

/** Which catalogue the work was found in: the library's own, or the national one. */
export type Catalogue = "local" | "global"

export type CodeAndName = { readonly code: string; readonly name: string }

/** A series the work is part of, with every work in it. */
export type WorkSeries = {
  readonly id: string | null
  readonly title: string
  /** Where this work sits; text, not a number: FBI has values like "1-3". */
  readonly numberInSeries: string | null
  readonly isPopular: boolean
  readonly readThisFirst: boolean
  readonly readThisWhenever: boolean
  readonly members: readonly {
    readonly workId: WorkId
    readonly title: string
    readonly numberInSeries: string | null
  }[]
}

/** Another work made from this one, e.g. the film of the book. */
export type Adaptation = {
  readonly workId: WorkId
  readonly workTypes: readonly string[]
  readonly title: string
}

// A film's or series' full title already names its season, disc or episodes;
// for anything else a non-Danish work's title gets its language, e.g.
// "My Title (engelsk)", which FBI only sets for non-Danish works.
const displayTitle = (work: FbiWork): string => {
  const full = work.titles.full.join(", ") || null
  const original = work.titles.original.join(", ") || null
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
  /** All of FBI's full titles as one, "" when none. */
  readonly fullTitle: string
  /** One paragraph per element. */
  readonly abstract: readonly string[]
  readonly creators: readonly string[]
  readonly genreAndForm: readonly string[]
  /** General material types, e.g. "BOOKS" or "FILMS". */
  readonly generalMaterialTypes: readonly string[]
  readonly firstPublishedYear: number | null
  readonly series: readonly WorkSeries[]
  readonly languages: readonly Language[]
  readonly subjects: readonly string[]
  /** Subjects DBC has checked, a subset of subjects. */
  readonly verifiedSubjects: readonly string[]
  readonly fictionNonfiction: CodeAndName | null
  readonly dk5: CodeAndName | null
  readonly reviewPids: readonly Pid[]
  readonly adaptations: readonly Adaptation[]
  readonly records: readonly WorkRecord[]
  /** The record that best represents the work, e.g. for its cover. */
  readonly bestRepresentation: WorkRecord
  readonly latest: WorkRecord

  private constructor(work: FbiWork, catalogue: Catalogue) {
    // Every work in the catalogue exists because some record does.
    if (work.manifestations.all.length === 0) {
      throw new Error(`Work ${work.workId} has no records`)
    }
    this.id = work.workId
    this.catalogue = catalogue
    this.title = displayTitle(work)
    this.originalTitle = work.titles.original[0] ?? null
    this.fullTitle = work.titles.full.join(", ")
    this.abstract = work.abstract
    this.creators = work.creators.map(({ display }) => display)
    this.genreAndForm = work.genreAndForm
    this.generalMaterialTypes = work.materialTypes.map(
      ({ materialTypeGeneral }) => materialTypeGeneral.code
    )
    this.firstPublishedYear = work.workYear?.year ?? null
    this.series = work.series.map(series => ({
      id: series.seriesId ?? null,
      title: series.title,
      numberInSeries: series.numberInSeries ?? null,
      isPopular: series.isPopular ?? false,
      readThisFirst: series.readThisFirst ?? false,
      readThisWhenever: series.readThisWhenever ?? false,
      members: series.members.map(member => ({
        workId: member.work.workId,
        title: member.work.titles.main[0] ?? "",
        numberInSeries: member.numberInSeries ?? null,
      })),
    }))
    this.languages = work.mainLanguages
    this.subjects = work.subjects?.all.map(({ display }) => display) ?? []
    this.verifiedSubjects = work.subjects?.dbcVerified.map(({ display }) => display) ?? []
    this.fictionNonfiction = work.fictionNonfiction
    this.dk5 = work.dk5MainEntry
    this.reviewPids = work.relations?.hasReview.map(({ pid }) => pid) ?? []
    this.adaptations =
      work.relations?.hasAdaptation.map(({ ownerWork }) => ({
        workId: ownerWork.workId,
        workTypes: ownerWork.workTypes,
        title: ownerWork.titles.main[0] ?? "",
      })) ?? []
    this.records = work.manifestations.all.map(WorkRecord.createFromFbi)
    const record = (pid: string | undefined) =>
      this.records.find(candidate => candidate.pid === pid) ?? this.records[0]
    this.bestRepresentation = record(work.manifestations.bestRepresentation?.pid)
    this.latest = record(work.manifestations.latest?.pid)
  }

  /** FBI's workById answer. Null when FBI knows no work by that id. */
  static createFromFbi(fbiResponse: unknown, catalogue: Catalogue = "local"): Work | null {
    const { work } = WorkByIdResponseSchema.parse(fbiResponse)
    return work ? new Work(work, catalogue) : null
  }

  /** Records by their first material type; records without one are left out. */
  /**
   * The records by first material type. Types and records go newest first, the
   * order the material page has always shown its labels and reserved in.
   */
  get recordsByMaterialType(): ReadonlyMap<string, readonly WorkRecord[]> {
    const byType = new Map<string, WorkRecord[]>()
    for (const record of this.recordsNewestFirst) {
      if (!record.materialType) continue
      byType.set(record.materialType, [...(byType.get(record.materialType) ?? []), record])
    }
    return byType
  }

  /** The material type to show first: a book if the best record is one, else its own type. */
  get bestMaterialType(): string {
    const best = [this.bestRepresentation, this.latest, ...this.records].find(
      record => record.materialType
    )
    if (!best) return ""
    return best.isBook ? "bog" : best.materialType
  }

  /** Newest first; editions from the same year go by edition number. */
  private get recordsNewestFirst(): readonly WorkRecord[] {
    return [...this.records].sort(
      (a, b) =>
        (b.publicationYear ?? 0) - (a.publicationYear ?? 0) ||
        (a.editionNumber !== null && b.editionNumber !== null
          ? b.editionNumber - a.editionNumber
          : 0)
    )
  }

  /**
   * The editions grouped by material type in alphabetical order, newest
   * first within a type. Editions from the same year go by edition number.
   */
  get editions(): readonly WorkRecord[] {
    const newestFirst = this.recordsNewestFirst
    const type = (record: WorkRecord) => record.materialType || "unknown"
    return [...new Set(newestFirst.map(type))]
      .sort()
      .flatMap(materialType => newestFirst.filter(record => type(record) === materialType))
  }

  get primaryCreator(): string | null {
    return this.creators[0] ?? null
  }

  get isFiction(): boolean {
    return this.fictionNonfiction?.code === "FICTION"
  }
}
