import { isAudioMaterialType, isEbookMaterialType } from "@/components/pages/workPageLayout/helper"

import type { TBookQuizRange } from "./questions"

// Books shown per section at a time: one row.
export const BOOKS_PER_ROW = 4

// The smallest shape rank needs, so it works with any query that includes the
// material types and audience ages of the manifestations.
export type TRankableWork = {
  workId: string
  manifestations: {
    all: {
      materialTypes: { materialTypeSpecific: { code: string } }[]
      audience?: { ages: { begin?: number | null; end?: number | null }[] } | null
    }[]
  }
}

// The age spans of the work's editions. Age data is often only set on some of
// them. A missing begin or end falls back to the other.
export const getWorkAgeSpans = (work: TRankableWork): TBookQuizRange[] =>
  work.manifestations.all.flatMap(({ audience }) =>
    (audience?.ages ?? []).flatMap((age): TBookQuizRange[] => {
      const begin = age.begin ?? age.end
      const end = age.end ?? age.begin
      return begin != null && end != null ? [[begin, end]] : []
    })
  )

// Years the best fitting edition reaches outside the chosen range it fits
// best. 0 means fully inside. The search matches per edition and per range
// too, see ageCql in searches.ts. Null when the work has no age data.
export const getAgeSpill = (work: TRankableWork, ranges: TBookQuizRange[]): number | null => {
  const spills = getWorkAgeSpans(work).flatMap(([begin, end]) =>
    ranges.map(([low, high]) => Math.max(0, low - begin) + Math.max(0, end - high))
  )
  return spills.length > 0 ? Math.min(...spills) : null
}

// The age rule: the works that fit the chosen ages best come first. The
// smallest spill wins, and works without age data go last. Works that fit
// equally well keep the order they came in. Without a chosen age there is
// nothing to sort on.
export const sortByAgeFit = <TWork extends TRankableWork>(
  works: TWork[],
  ageRanges: TBookQuizRange[]
): TWork[] => {
  if (ageRanges.length === 0) return works

  // Not Infinity, as two of them subtracted give NaN.
  const getSpill = (work: TWork) => getAgeSpill(work, ageRanges) ?? Number.MAX_SAFE_INTEGER
  return [...works].sort((a, b) => getSpill(a) - getSpill(b))
}

// Whether one of the work's editions is an e-book or an audiobook.
export const hasEbookOrAudiobook = (work: TRankableWork) =>
  work.manifestations.all.some(({ materialTypes }) =>
    materialTypes.some(
      ({ materialTypeSpecific: { code } }) => isEbookMaterialType(code) || isAudioMaterialType(code)
    )
  )

// The digital rule: the works with an e-book or audiobook come before those
// that are only physical. Each of the two keeps the order it came in.
export const sortDigitalFirst = <TWork extends TRankableWork>(works: TWork[]): TWork[] => [
  ...works.filter(hasEbookOrAudiobook),
  ...works.filter(work => !hasEbookOrAudiobook(work)),
]

// All books that fit one search, best first. The two rules are applied
// one after the other, and the last one weighs the most: digital first, then
// the age fit among each of the two, then FBI's own order.
//
// No works are dropped: the search already leaves out the books that reach too
// far outside the chosen ages, and the physical books fill up a section with
// few of the others. Searches are ranked independently, so the same book can
// appear in several sections.
export const getSearchWorkPool = <TWork extends TRankableWork>(
  works: TWork[],
  ageRanges: TBookQuizRange[]
): TWork[] => sortDigitalFirst(sortByAgeFit(works, ageRanges))
