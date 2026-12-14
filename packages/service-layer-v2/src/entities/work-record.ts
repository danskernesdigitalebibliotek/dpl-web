import { z } from "zod"

import type { FbiRecordFragment } from "../../fbi/src/generated/graphql"
import type { SchemaAccepts } from "./contract"

// Same shapes as react/src/core/utils/types/ids.ts, so ids pass between them.
export type Pid = `${number}-${string}:${string}`

export const PidSchema = z
  .string()
  .regex(/^\d+-[^:]+:.+$/)
  .transform(pid => pid as Pid)

// A list FBI always sends may be missing from a partial answer (or a test
// fixture); an empty list says the same thing.
export const list = <T extends z.ZodTypeAny>(item: T) =>
  z
    .array(item)
    .nullish()
    .transform(items => items ?? [])

const displays = list(z.object({ display: z.string() }))

export const LanguageSchema = z
  .object({ display: z.string(), iso639Set1: z.string().nullish() })
  .transform(({ display, iso639Set1 }) => ({ name: display, isoCode: iso639Set1 ?? null }))

export type Language = z.output<typeof LanguageSchema>

const titleOf = z.object({ title: z.object({ display: z.string() }) })
const leaf = titleOf.extend({
  contributors: list(z.string()),
  playingTime: z.string().nullish(),
})

export type ContentsEntry = {
  readonly title: string
  readonly creators: readonly string[]
  readonly contributors: readonly string[]
  readonly playingTime: string | null
  readonly entries: readonly ContentsEntry[]
}

type RawEntry = z.infer<typeof leaf> & {
  creators?: {
    persons?: { display: string }[] | null
    corporations?: { display: string }[] | null
  } | null
  sublevel?: RawEntry[] | null
}

const toEntry = (entry: RawEntry): ContentsEntry => ({
  title: entry.title.display,
  creators: [...(entry.creators?.persons ?? []), ...(entry.creators?.corporations ?? [])].map(
    ({ display }) => display
  ),
  contributors: entry.contributors,
  playingTime: entry.playingTime ?? null,
  entries: (entry.sublevel ?? []).map(toEntry),
})

const sublevel = leaf.extend({ sublevel: list(leaf) })
const entry = leaf.extend({
  creators: z.object({ persons: displays, corporations: displays }).nullish(),
  sublevel: list(sublevel),
})

/** A table of contents: a heading and its entries, or just raw text. */
export type ContentsSection = {
  readonly heading: string
  readonly type: string
  readonly raw: string | null
  readonly entries: readonly ContentsEntry[]
}

export type RecordAccess =
  | {
      readonly type: "url"
      readonly url: string
      readonly origin: string
      readonly loginRequired: boolean
      readonly status: string | null
    }
  | {
      readonly type: "ereol"
      readonly url: string
      readonly origin: string
      readonly canAlwaysBeLoaned: boolean
    }
  | { readonly type: "retriever"; readonly id: string }
  | { readonly type: "interLibraryLoan"; readonly loanIsPossible: boolean }
  | { readonly type: "digitalArticle"; readonly issn: string }

const AccessSchema = z.discriminatedUnion("__typename", [
  z.object({
    __typename: z.literal("AccessUrl"),
    url: z.string(),
    origin: z.string(),
    loginRequired: z.boolean().nullish(),
    status: z.string().nullish(),
  }),
  z.object({
    __typename: z.literal("Ereol"),
    url: z.string(),
    origin: z.string(),
    canAlwaysBeLoaned: z.boolean().nullish(),
  }),
  z.object({ __typename: z.literal("RetrieverService"), id: z.string() }),
  z.object({ __typename: z.literal("InterLibraryLoan"), loanIsPossible: z.boolean().nullish() }),
  z.object({ __typename: z.literal("DigitalArticleService"), issn: z.string() }),
])

const toAccess = (access: z.infer<typeof AccessSchema>): RecordAccess => {
  switch (access.__typename) {
    case "AccessUrl":
      return {
        type: "url",
        url: access.url,
        origin: access.origin,
        loginRequired: access.loginRequired ?? false,
        status: access.status ?? null,
      }
    case "Ereol":
      return {
        type: "ereol",
        url: access.url,
        origin: access.origin,
        canAlwaysBeLoaned: access.canAlwaysBeLoaned ?? false,
      }
    case "RetrieverService":
      return { type: "retriever", id: access.id }
    case "InterLibraryLoan":
      return { type: "interLibraryLoan", loanIsPossible: access.loanIsPossible ?? false }
    case "DigitalArticleService":
      return { type: "digitalArticle", issn: access.issn }
  }
}

// A record as FBI's workById answer carries it. Parsed as part of the work,
// so it is exported for Work's schema rather than parsed on its own.
export const FbiRecordSchema = z.object({
  pid: PidSchema,
  titles: z.object({ main: list(z.string()), original: list(z.string()) }),
  creators: displays,
  contributors: list(
    z.object({
      display: z.string(),
      roles: list(z.object({ function: z.object({ singular: z.string() }) })),
    })
  ),
  materialTypes: list(z.object({ materialTypeSpecific: z.object({ display: z.string() }) })),
  accessTypes: list(z.object({ code: z.string() })),
  // Kinds of access this package does not know yet are dropped, not fatal.
  access: list(z.unknown()).transform(all =>
    all.flatMap(access => {
      const parsed = AccessSchema.safeParse(access)
      return parsed.success ? [toAccess(parsed.data)] : []
    })
  ),
  identifiers: list(z.object({ type: z.string(), value: z.string() })),
  languages: z.object({ main: list(LanguageSchema), notes: list(z.string()) }).nullish(),
  edition: z
    .object({
      summary: z.string().nullish(),
      publicationYear: z
        .object({ display: z.string().nullish(), year: z.number().nullish() })
        .nullish(),
    })
    .nullish(),
  publisher: list(z.string()),
  genreAndForm: list(z.string()),
  source: list(z.string()),
  subjects: z.object({ all: displays }).nullish(),
  fictionNonfiction: z.object({ code: z.string() }).nullish(),
  notes: list(z.object({ display: list(z.string()) })),
  physicalDescription: z
    .object({ summaryFull: z.string().nullish(), numberOfPages: z.number().nullish() })
    .nullish(),
  audience: z
    .object({
      generalAudience: list(z.string()),
      ages: displays,
      childrenOrAdults: list(z.object({ display: z.string(), code: z.string() })),
    })
    .nullish(),
  hostPublication: z.object({ summary: z.string().nullish() }).nullish(),
  shelfmark: z.object({ shelfmark: z.string(), postfix: z.string().nullish() }).nullish(),
  catalogueCodes: z.object({ otherCatalogues: list(z.string()) }).nullish(),
  contents: list(
    z.object({
      heading: z.string(),
      type: z.string(),
      raw: z.string().nullish(),
      entries: list(entry),
    })
  ),
})

type _FbiRecordContract = SchemaAccepts<typeof FbiRecordSchema, FbiRecordFragment>

type FbiRecord = z.infer<typeof FbiRecordSchema>

/** One edition of a work, e.g. the 2019 paperback or the audiobook. */
export class WorkRecord {
  readonly pid: Pid
  /** The main title, "" when FBI has none. */
  readonly title: string
  readonly originalTitle: string | null
  readonly mainTitles: readonly string[]
  readonly originalTitles: readonly string[]
  readonly creators: readonly string[]
  readonly contributors: readonly { readonly name: string; readonly roles: readonly string[] }[]
  /** Specific material types, e.g. "bog" or "lydbog (online)". */
  readonly materialTypes: readonly string[]
  /** How it can be reached: "PHYSICAL" and/or "ONLINE". */
  readonly accessTypes: readonly string[]
  readonly access: readonly RecordAccess[]
  readonly identifiers: readonly { readonly type: string; readonly value: string }[]
  readonly languages: readonly Language[]
  readonly languageNotes: readonly string[]
  /** Edition, contributors to it and year as one text, e.g. "3. udgave, 2005". */
  readonly edition: string | null
  readonly publicationYear: number | null
  /** The year as FBI shows it, which may be a range like "2019-2021". */
  readonly publicationYearDisplay: string | null
  readonly publishers: readonly string[]
  readonly genreAndForm: readonly string[]
  readonly source: readonly string[]
  readonly subjects: readonly string[]
  readonly fictionNonfictionCode: string | null
  readonly notes: readonly (readonly string[])[]
  readonly physicalDescription: string | null
  readonly numberOfPages: number | null
  readonly audience: {
    readonly general: readonly string[]
    readonly ages: readonly string[]
    readonly childrenOrAdults: readonly { readonly code: string; readonly name: string }[]
  }
  readonly hostPublication: string | null
  readonly shelfmark: { readonly shelfmark: string; readonly postfix: string | null } | null
  readonly otherCatalogues: readonly string[]
  readonly contents: readonly ContentsSection[]

  private constructor(record: FbiRecord) {
    this.pid = record.pid
    this.title = record.titles.main[0] ?? ""
    this.originalTitle = record.titles.original[0] ?? null
    this.mainTitles = record.titles.main
    this.originalTitles = record.titles.original
    this.creators = record.creators.map(({ display }) => display)
    this.contributors = record.contributors.map(({ display, roles }) => ({
      name: display,
      roles: roles.map(role => role.function.singular),
    }))
    this.materialTypes = record.materialTypes.map(
      ({ materialTypeSpecific }) => materialTypeSpecific.display
    )
    this.accessTypes = record.accessTypes.map(({ code }) => code)
    this.access = record.access
    this.identifiers = record.identifiers
    this.languages = record.languages?.main ?? []
    this.languageNotes = record.languages?.notes ?? []
    this.edition = record.edition?.summary || null
    // The page used to sort by the shown year, so it stands in when FBI sends no number.
    const yearShown = Number.parseInt(record.edition?.publicationYear?.display ?? "", 10)
    this.publicationYear =
      record.edition?.publicationYear?.year ?? (Number.isNaN(yearShown) ? null : yearShown)
    this.publicationYearDisplay = record.edition?.publicationYear?.display || null
    this.publishers = record.publisher
    this.genreAndForm = record.genreAndForm
    this.source = record.source
    this.subjects = record.subjects?.all.map(({ display }) => display) ?? []
    this.fictionNonfictionCode = record.fictionNonfiction?.code ?? null
    this.notes = record.notes.map(({ display }) => display)
    this.physicalDescription = record.physicalDescription?.summaryFull || null
    this.numberOfPages = record.physicalDescription?.numberOfPages ?? null
    this.audience = {
      general: record.audience?.generalAudience ?? [],
      ages: record.audience?.ages.map(({ display }) => display) ?? [],
      childrenOrAdults:
        record.audience?.childrenOrAdults.map(({ code, display }) => ({ code, name: display })) ??
        [],
    }
    this.hostPublication = record.hostPublication?.summary || null
    this.shelfmark = record.shelfmark
      ? { shelfmark: record.shelfmark.shelfmark, postfix: record.shelfmark.postfix ?? null }
      : null
    this.otherCatalogues = record.catalogueCodes?.otherCatalogues ?? []
    this.contents = record.contents.map(section => ({
      heading: section.heading,
      type: section.type,
      raw: section.raw ?? null,
      entries: section.entries.map(toEntry),
    }))
  }

  static createFromFbi(record: FbiRecord): WorkRecord {
    return new WorkRecord(record)
  }

  /**
   * The title to show for this edition: its main titles, which are translated
   * and name e.g. the season and disc, else its original ones. "" when none.
   */
  get displayTitle(): string {
    return this.mainTitles.join(", ") || this.originalTitles.join(", ")
  }

  /** The first specific material type, "" when FBI has none. */
  get materialType(): string {
    return this.materialTypes[0] ?? ""
  }

  get isbns(): readonly string[] {
    return this.identifiersOfType("ISBN")
  }

  /** The id Publizon knows the e-book or audiobook by, if it has it. */
  get publizonId(): string | null {
    return this.identifiersOfType("PUBLIZON")[0] ?? null
  }

  /** The record id FBS knows this edition by: the part of the pid after ":". */
  get faustId(): string {
    return this.pid.slice(this.pid.indexOf(":") + 1)
  }

  /**
   * The edition number in the edition text, which may lead with the year:
   * "2025 (167. ajourførte udgave)" is 167. Null when it names none.
   */
  get editionNumber(): number | null {
    const match = this.edition?.match(/(\d+)\.\s*(?:\S+\s+)?udgave/i)
    return match ? Number(match[1]) : null
  }

  get isBook(): boolean {
    return this.materialTypes.some(type => type.toLowerCase() === "bog")
  }

  hasAccessType(code: string): boolean {
    return this.accessTypes.includes(code)
  }

  hasMaterialType(materialType: string): boolean {
    return this.materialTypes.includes(materialType)
  }

  private identifiersOfType(type: string): string[] {
    return this.identifiers.filter(identifier => identifier.type === type).map(({ value }) => value)
  }
}
