import type { QueryClient } from "@tanstack/react-query"

import type { TBookQuizColor } from "@/lib/book-quiz/groups"
import type { TBookQuizAnswers } from "@/lib/book-quiz/profile"
import {
  QUESTIONS,
  type TBookQuizQuestion,
  type TBookQuizQuestionId,
} from "@/lib/book-quiz/questions"
import {
  type TBookQuizSearch,
  getBookQuizSearches,
  getSearchQueryVariables,
  getShownSearches,
} from "@/lib/book-quiz/searches"
import { serializeBookQuizAnswers } from "@/lib/book-quiz/url"
import goConfig from "@/lib/config/goConfig"
import {
  type ComplexSearchForBookQuizQuery,
  useComplexSearchForBookQuizQuery,
} from "@/lib/graphql/generated/fbi/graphql"

export const getSelectedIds = (answers: TBookQuizAnswers, id: TBookQuizQuestionId): string[] =>
  answers[id] ?? []

// Multi questions toggle the option, the others replace the answer. In a multi
// question the "no answer" option stands alone: it takes the place of the other
// choices, and they take its place.
export const selectOption = (
  answers: TBookQuizAnswers,
  question: TBookQuizQuestion,
  optionId: string
): TBookQuizAnswers => {
  if (!question.multi) return { ...answers, [question.id]: [optionId] }

  const selected = getSelectedIds(answers, question.id)
  if (selected.includes(optionId)) {
    return { ...answers, [question.id]: selected.filter(id => id !== optionId) }
  }

  const isNone = (id: string) => Boolean(question.options.find(option => option.id === id)?.isNone)
  const kept = isNone(optionId) ? [] : selected.filter(id => !isNone(id))
  return { ...answers, [question.id]: [...kept, optionId] }
}

// The emojis of each question's answers for the progress circles, in the order
// the answers were chosen.
export const getStepEmojis = (answers: TBookQuizAnswers) =>
  QUESTIONS.map(question =>
    getSelectedIds(answers, question.id).flatMap(
      selectedId => question.options.find(option => option.id === selectedId)?.emoji ?? []
    )
  )

// The furthest question the progress bar may jump to: the first one that is
// neither answered nor skipped, as every question before it has been passed.
export const getFurthestStep = (answers: TBookQuizAnswers) => {
  const index = QUESTIONS.findIndex(
    question => answers[question.id] !== null && getSelectedIds(answers, question.id).length === 0
  )
  return index === -1 ? QUESTIONS.length - 1 : index
}

// The colour of the chosen option's group. Options without a group, and
// unselecting, keep the current colour.
export const getColorAfterSelect = (
  color: TBookQuizColor,
  answers: TBookQuizAnswers,
  question: TBookQuizQuestion,
  optionId: string
): TBookQuizColor => {
  if (!getSelectedIds(answers, question.id).includes(optionId)) return color
  return question.options.find(option => option.id === optionId)?.group?.color ?? color
}

// The content colours, which are the colours of the quiz without green.
export type TBookQuizContentColor = Exclude<TBookQuizColor, "green">

const CONTENT_COLORS: TBookQuizContentColor[] = ["orange", "blue", "purple", "pink"]

// The colours of the shapes in the loader: the content colours without the
// colour of the quiz, so the shapes stand out from its background and
// watermark. The first two are for the two big shapes.
export const getLoadingColors = (color: TBookQuizColor) =>
  CONTENT_COLORS.filter(contentColor => contentColor !== color)

// All chosen options in question order, for the loader.
export const getChosenOptions = (answers: TBookQuizAnswers) =>
  QUESTIONS.flatMap(question =>
    question.options.filter(option => getSelectedIds(answers, question.id).includes(option.id))
  )

export const getBookQuizResultUrl = (answers: TBookQuizAnswers) =>
  serializeBookQuizAnswers(`/${goConfig("routes.book-quiz")}`, answers)

// The query of a search, for the query cache. Shared by the result page and the
// quiz modal, which fills the cache before navigating, so the keys match.
export const getSearchQueryOptions = (cql: string) => {
  const variables = getSearchQueryVariables(cql)
  return {
    queryKey: useComplexSearchForBookQuizQuery.getKey(variables),
    queryFn: useComplexSearchForBookQuizQuery.fetcher(variables),
  }
}

// The searches shown on the result page, going by their results in the query
// cache so far, see getShownSearches.
export const getShownBookQuizSearches = (queryClient: QueryClient, searches: TBookQuizSearch[]) =>
  getShownSearches(searches, ({ cql }) => {
    const { queryKey } = getSearchQueryOptions(cql)
    return queryClient.getQueryData<ComplexSearchForBookQuizQuery>(queryKey)?.complexSearch.works
      .length
  })

// Puts the books for the shown searches in the query cache, so the result page
// shows them at once. Searches in rounds: each round fetches the shown searches
// that are not in the cache yet, and those with too few books let more searches in
// for the next round. A failed search stays in the cache as failed, and is
// fetched again by the page.
export const prefetchBookQuizResults = async (
  queryClient: QueryClient,
  answers: TBookQuizAnswers
) => {
  const searches = getBookQuizSearches(answers)
  for (;;) {
    const missing = getShownBookQuizSearches(queryClient, searches).filter(
      ({ cql }) => !queryClient.getQueryState(getSearchQueryOptions(cql).queryKey)
    )
    if (missing.length === 0) return
    await Promise.all(
      missing.map(({ cql }) => queryClient.prefetchQuery(getSearchQueryOptions(cql)))
    )
  }
}
