import type { QueryClient } from "@tanstack/react-query"

import type { TBookQuizAnswers } from "@/lib/book-quiz/answers"
import type { TBookQuizColor } from "@/lib/book-quiz/groups"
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

// Multi questions toggle, the others replace. "No answer" stands alone.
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

// For the progress circles, in the order chosen.
export const getStepEmojis = (answers: TBookQuizAnswers) =>
  QUESTIONS.map(question =>
    getSelectedIds(answers, question.id).flatMap(
      selectedId => question.options.find(option => option.id === selectedId)?.emoji ?? []
    )
  )

// The first question neither answered nor skipped.
export const getFurthestStep = (answers: TBookQuizAnswers) => {
  const index = QUESTIONS.findIndex(
    question => answers[question.id] !== null && getSelectedIds(answers, question.id).length === 0
  )
  return index === -1 ? QUESTIONS.length - 1 : index
}

// Options without a group, and unselecting, keep the colour.
export const getColorAfterSelect = (
  color: TBookQuizColor,
  answers: TBookQuizAnswers,
  question: TBookQuizQuestion,
  optionId: string
): TBookQuizColor => {
  if (!getSelectedIds(answers, question.id).includes(optionId)) return color
  return question.options.find(option => option.id === optionId)?.group?.color ?? color
}

export type TBookQuizContentColor = Exclude<TBookQuizColor, "green">

const CONTENT_COLORS: TBookQuizContentColor[] = ["orange", "blue", "purple", "pink"]

// Without the quiz's own colour, so the shapes stand out.
export const getLoadingColors = (color: TBookQuizColor) =>
  CONTENT_COLORS.filter(contentColor => contentColor !== color)

// For the loader, in question order.
export const getChosenOptions = (answers: TBookQuizAnswers) =>
  QUESTIONS.flatMap(question =>
    question.options.filter(option => getSelectedIds(answers, question.id).includes(option.id))
  )

export const getBookQuizResultUrl = (answers: TBookQuizAnswers) =>
  serializeBookQuizAnswers(`/${goConfig("routes.book-quiz")}`, answers)

// Shared by the result page and the modal, so the cache keys match.
export const getSearchQueryOptions = (cql: string) => {
  const variables = getSearchQueryVariables(cql)
  return {
    queryKey: useComplexSearchForBookQuizQuery.getKey(variables),
    queryFn: useComplexSearchForBookQuizQuery.fetcher(variables),
  }
}

// Going by the results in the cache so far.
export const getShownBookQuizSearches = (queryClient: QueryClient, searches: TBookQuizSearch[]) =>
  getShownSearches(searches, ({ cql }) => {
    const { queryKey } = getSearchQueryOptions(cql)
    return queryClient.getQueryData<ComplexSearchForBookQuizQuery>(queryKey)?.complexSearch.works
      .length
  })

// Fills the cache before the result page opens. In rounds, as searches with too
// few books let the next ones in. A failed search is fetched again by the page.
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
