import { filterFalsyValuesFromArray } from "@/lib/helpers/helper.arrays"

import { NONFICTION, type TBookQuizClause } from "./groups"
import {
  type TBookQuizAnswers,
  type TBookQuizGroupOption,
  getBookQuizProfile,
  getGroupAnswers,
} from "./profile"
import type { TBookQuizRange } from "./questions"
import { BOOKS_PER_STEP } from "./rank"

// One search, and one section on the result page.
export type TLadderStep = {
  id: string
  // The answers the step searches on. A work has to match all of them. Empty
  // in a fallback step.
  answers: TBookQuizGroupOption[]
  // Only on a fallback step, which is not built on the user's answers: what
  // its books are, see FALLBACKS.
  fallback?: { label: string; emoji: string }
  cql: string
}

// What the result page falls back to when the answers give nothing to search
// on: a few wide searches with a section each, so there are always books to
// show. They are not answers, so they are not groups in groups.ts.
const FALLBACKS: { id: string; label: string; emoji: string; match: TBookQuizClause[] }[] = [
  {
    id: "novels",
    label: "Romaner",
    emoji: "📖",
    match: [{ cqlIndex: "phrase.genreandform", cqlValues: ["romaner"] }],
  },
  // The same books as the "På opdagelse i laboratoriet" answer.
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

// Books fetched per step, so the result page has more to show than the first
// few, and enough to put the e-books and audiobooks first, see rank.ts. A whole
// number of rows, so the last row is full too.
const FETCH_PER_STEP = 8 * BOOKS_PER_STEP

// Query variables for one step. Shared by the result page sections and the
// quiz modal, which fills the cache before navigating, so the keys match.
export const getStepQueryVariables = (cql: string) => ({ cql, limit: FETCH_PER_STEP })

const EASY_TO_READ_CQL = 'phrase.generalaudience="let at læse"'

const clauseCql = (clauses: TBookQuizClause[]) =>
  `(${clauses
    .flatMap(clause => clause.cqlValues.map(value => `${clause.cqlIndex}="${value}"`))
    .join(" OR ")})`

// Matches the works that can be read or listened to online. The same material
// types that count as an e-book or an audiobook in the rest of GO, see
// isEbookMaterialType and isAudioMaterialType, by the names FBI searches on.
// Podcasts do not count.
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

// Matches when one edition of the work is for the chosen ages and reaches at
// most AGE_TOLERANCE years outside them. `within` alone only asks for overlap,
// so most of the books for 9-10 would be for 10-14. FBI matches per edition, and
// the ages index holds every year of an edition's span.
const ageCql = ([low, high]: TBookQuizRange) =>
  `(ages within "${low} ${high}" NOT ages>=${high + AGE_TOLERANCE + 1} NOT ages<=${low - AGE_TOLERANCE - 1})`

// A book has to be for one of the chosen ages.
const agesCql = (ranges: TBookQuizRange[]) =>
  ranges.length > 1 ? `(${ranges.map(ageCql).join(" OR ")})` : ageCql(ranges[0])

// Every way to pick `size` of the items, in the order of the items.
const getCombinations = <T>(items: T[], size: number): T[][] =>
  size === 0
    ? [[]]
    : items.flatMap((item, index) =>
        getCombinations(items.slice(index + 1), size - 1).map(rest => [item, ...rest])
      )

// The search ladder, from most to least specific: first all the answers
// together, then every combination with one answer less, down to one answer at
// a time. All answers weigh the same, so the steps are only sorted by how many
// answers they hold. Skipped questions and answers without a group ("Det er
// forskelligt", "Ingen af delene") are not part of the ladder.
//
// Without any answer to search on, the ladder is the fallbacks, one step each.
//
// Age, reading level and DIGITAL_CQL apply to every step, so every book can be
// read or listened to online. The "easy" reading level only gives books marked
// as easy to read, and then the age is not searched on, as the two together
// leave too few books. The books are still sorted by the age, see rank.ts. The
// "advanced" reading level leaves out the books marked as easy to read.
export const getLadderSteps = (answers: TBookQuizAnswers): TLadderStep[] => {
  const { ageRanges, readingLevel } = getBookQuizProfile(answers)
  const isEasy = readingLevel === "easy"
  const always = filterFalsyValuesFromArray([
    ageRanges.length > 0 && !isEasy ? agesCql(ageRanges) : null,
    isEasy ? EASY_TO_READ_CQL : null,
    DIGITAL_CQL,
  ])
  // CQL has no "AND NOT": what a work may not match comes last, after NOT.
  const never = readingLevel === "advanced" ? ` NOT ${EASY_TO_READ_CQL}` : ""
  // A work has to match every one of the given sets of clauses.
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
    getCombinations(groupAnswers, size).map(stepAnswers => ({
      id: stepAnswers.map(option => option.id).join("+"),
      answers: stepAnswers,
      cql: getCql(stepAnswers.map(option => option.group.match)),
    }))
  )
}

// Sections shown on the result page at most.
export const MAX_SECTIONS = 7

// The steps to search on and show. `getBookCount` tells how many books a
// step's search gave, or nothing when it has not been searched on yet.
//
// A step needs enough books to fill a row to get a section, so the page is not
// made of sections with a single book. The first MAX_SECTIONS such steps are
// shown, and steps not searched on yet count along until they are. A step that
// comes back with too few books lets the next step in, so only as many steps
// are searched on as it takes to fill the page.
//
// Steps with fewer books only get the places that are left when all steps
// have been searched on, so the books still show when there is little to find.
export const getShownSteps = (
  steps: TLadderStep[],
  getBookCount: (step: TLadderStep) => number | undefined
): TLadderStep[] => {
  const counts = new Map(steps.map(step => [step, getBookCount(step)]))
  const isCandidate = (count?: number) => count === undefined || count >= BOOKS_PER_STEP
  const isSparse = (count?: number) => count !== undefined && count > 0 && count < BOOKS_PER_STEP

  const candidates = steps.filter(step => isCandidate(counts.get(step))).slice(0, MAX_SECTIONS)
  const sparse = steps
    .filter(step => isSparse(counts.get(step)))
    .slice(0, MAX_SECTIONS - candidates.length)
  const shown = new Set([...candidates, ...sparse])

  return steps.filter(step => shown.has(step))
}
