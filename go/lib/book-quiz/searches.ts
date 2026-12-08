import type { QueryClient } from "@tanstack/react-query"

import {
  type ComplexSearchForBookQuizQuery,
  useComplexSearchForBookQuizQuery,
} from "@/lib/graphql/generated/fbi/graphql"
import { filterFalsyValuesFromArray } from "@/lib/helpers/helper.arrays"

import {
  type TBookQuizAnswers,
  type TBookQuizGroupOption,
  getAgeRanges,
  getGroupAnswers,
  getReadingLevel,
} from "./answers"
import { NONFICTION, type TBookQuizClause } from "./groups"
import type { TBookQuizRange } from "./questions"
import { BOOKS_PER_ROW } from "./rank"

// One search, and one section on the result page.
export type TBookQuizSearch = {
  id: string
  // Empty in a fallback.
  answers: TBookQuizGroupOption[]
  // Only on a fallback, which is not built on the answers.
  fallback?: { label: string; emoji: string }
  cql: string
}

// Wide searches for when the answers give nothing to search on.
const FALLBACKS: { id: string; label: string; emoji: string; match: TBookQuizClause[] }[] = [
  {
    id: "novels",
    label: "Romaner",
    emoji: "📖",
    match: [{ cqlIndex: "phrase.genreandform", cqlValues: ["romaner"] }],
  },
  { id: "nonfiction", label: "Fakta", emoji: "🧪", match: NONFICTION.match },
  {
    id: "creative",
    label: "Krea og kultur",
    emoji: "🎨",
    match: [{ cqlIndex: "phrase.subject", cqlValues: ["krea og kultur"] }],
  },
  {
    id: "my-life",
    label: "Mit liv",
    emoji: "🏠",
    match: [{ cqlIndex: "phrase.subject", cqlValues: ["mit liv"] }],
  },
]

// Whole rows, enough for "Vis flere bøger".
const FETCH_PER_SEARCH = 8 * BOOKS_PER_ROW

// Shared by the result page and the quiz modal, which fills the cache, so the
// query keys match.
export const getSearchQueryOptions = (cql: string) => {
  const variables = { cql, limit: FETCH_PER_SEARCH }
  return {
    queryKey: useComplexSearchForBookQuizQuery.getKey(variables),
    queryFn: useComplexSearchForBookQuizQuery.fetcher(variables),
  }
}

const EASY_TO_READ_CQL = 'phrase.generalaudience="let at læse"'

const clauseCql = (clauses: TBookQuizClause[]) =>
  `(${clauses
    .flatMap(clause => clause.cqlValues.map(value => `${clause.cqlIndex}="${value}"`))
    .join(" OR ")})`

// E-books and audiobooks, by the names FBI searches on. Podcasts do not count.
export const DIGITAL_CQL = clauseCql([
  {
    cqlIndex: "phrase.specificmaterialtype",
    cqlValues: [
      "e-bog",
      "lydbog (online)",
      "billedbog (online)",
      "billedbog (elektronisk)",
      "tegneserie (online)",
      "tegneserie (elektronisk)",
      "graphic novel (online)",
      "graphic novel (elektronisk)",
    ],
  },
])

// How many years an edition's age span may reach outside the chosen ages.
const AGE_TOLERANCE = 2

// `within` alone only asks for overlap, so most books for 9-10 would be for
// 10-14. The NOTs keep an edition within AGE_TOLERANCE of the chosen ages.
const ageCql = ([low, high]: TBookQuizRange) =>
  `(ages within "${low} ${high}" NOT ages>=${high + AGE_TOLERANCE + 1} NOT ages<=${low - AGE_TOLERANCE - 1})`

const agesCql = (ranges: TBookQuizRange[]) =>
  ranges.length > 1 ? `(${ranges.map(ageCql).join(" OR ")})` : ageCql(ranges[0])

// Every way to pick `size` of the items, in order.
const getCombinations = <T>(items: T[], size: number): T[][] =>
  size === 0
    ? [[]]
    : items.flatMap((item, index) =>
        getCombinations(items.slice(index + 1), size - 1).map(rest => [item, ...rest])
      )

// All answers together first, then every combination with one answer less,
// down to one at a time. Without answers to search on, the fallbacks.
// Age, reading level and DIGITAL_CQL apply to every search. "Easy" drops the
// age, as the two together leave too few books.
export const getBookQuizSearches = (answers: TBookQuizAnswers): TBookQuizSearch[] => {
  const ageRanges = getAgeRanges(answers)
  const readingLevel = getReadingLevel(answers)
  const isEasy = readingLevel === "easy"
  const always = filterFalsyValuesFromArray([
    ageRanges.length > 0 && !isEasy ? agesCql(ageRanges) : null,
    isEasy ? EASY_TO_READ_CQL : null,
    DIGITAL_CQL,
  ])
  // CQL has no "AND NOT", so the exclusion goes last.
  const never = readingLevel === "advanced" ? ` NOT ${EASY_TO_READ_CQL}` : ""
  const getCql = (matches: TBookQuizClause[][]) =>
    [...matches.map(clauseCql), ...always].join(" AND ") + never

  const groupAnswers = getGroupAnswers(answers)
  if (groupAnswers.length === 0) {
    return FALLBACKS.map(({ id, label, emoji, match }) => ({
      id: `fallback-${id}`,
      answers: [],
      fallback: { label, emoji },
      cql: getCql([match]),
    }))
  }

  const sizes = groupAnswers.map((_, index) => groupAnswers.length - index)
  return sizes.flatMap(size =>
    getCombinations(groupAnswers, size).map(searchAnswers => ({
      id: searchAnswers.map(option => option.id).join("+"),
      answers: searchAnswers,
      cql: getCql(searchAnswers.map(option => option.group.match)),
    }))
  )
}

// Sections shown on the result page at most.
export const MAX_SECTIONS = 7

// A search needs a full row of books to get a section. Searches not run yet
// count until they are, so only as many run as it takes to fill the page.
// Searches with fewer books get the places left at the end.
export const getShownSearches = (
  searches: TBookQuizSearch[],
  getBookCount: (search: TBookQuizSearch) => number | undefined
): TBookQuizSearch[] => {
  const counts = new Map(searches.map(search => [search, getBookCount(search)]))
  const isCandidate = (count?: number) => count === undefined || count >= BOOKS_PER_ROW
  const isSparse = (count?: number) => count !== undefined && count > 0 && count < BOOKS_PER_ROW

  const candidates = searches
    .filter(search => isCandidate(counts.get(search)))
    .slice(0, MAX_SECTIONS)
  const sparse = searches
    .filter(search => isSparse(counts.get(search)))
    .slice(0, MAX_SECTIONS - candidates.length)
  const shown = new Set([...candidates, ...sparse])

  return searches.filter(search => shown.has(search))
}

// Going by the results in the cache so far.
export const getShownBookQuizSearches = (queryClient: QueryClient, searches: TBookQuizSearch[]) =>
  getShownSearches(searches, ({ cql }) => {
    const { queryKey } = getSearchQueryOptions(cql)
    return queryClient.getQueryData<ComplexSearchForBookQuizQuery>(queryKey)?.complexSearch.works
      .length
  })
