import type { TBookQuizRange } from "./questions"

// Books shown per section at a time: one row.
export const BOOKS_PER_ROW = 4

// The fields ranking needs, so any query with them works.
export type TRankableWork = {
  workId: string
  manifestations: {
    all: {
      audience?: { ages: { begin?: number | null; end?: number | null }[] } | null
    }[]
  }
}

// Age data is often only on some editions. A missing begin or end falls back
// to the other.
export const getWorkAgeSpans = (work: TRankableWork): TBookQuizRange[] =>
  work.manifestations.all.flatMap(({ audience }) =>
    (audience?.ages ?? []).flatMap((age): TBookQuizRange[] => {
      const begin = age.begin ?? age.end
      const end = age.end ?? age.begin
      return begin != null && end != null ? [[begin, end]] : []
    })
  )

// Years the best fitting edition reaches outside the chosen ages. 0 is fully
// inside, null is no age data.
export const getAgeSpill = (work: TRankableWork, ranges: TBookQuizRange[]): number | null => {
  const spills = getWorkAgeSpans(work).flatMap(([begin, end]) =>
    ranges.map(([low, high]) => Math.max(0, low - begin) + Math.max(0, end - high))
  )
  return spills.length > 0 ? Math.min(...spills) : null
}

// Best age fit first, works without age data last, otherwise FBI's order. The
// same book can show in several sections.
export const sortByAgeFit = <TWork extends TRankableWork>(
  works: TWork[],
  ageRanges: TBookQuizRange[]
): TWork[] => {
  if (ageRanges.length === 0) return works

  // Not Infinity, as Infinity - Infinity is NaN.
  const getSpill = (work: TWork) => getAgeSpill(work, ageRanges) ?? Number.MAX_SAFE_INTEGER
  return [...works].sort((a, b) => getSpill(a) - getSpill(b))
}
