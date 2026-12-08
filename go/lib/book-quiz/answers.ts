import type { TBookQuizColor, TBookQuizGroup } from "./groups"
import {
  type TBookQuizOption,
  type TBookQuizQuestion,
  type TBookQuizQuestionId,
  getQuestion,
} from "./questions"

// Option ids per question. Always a list, so a question can switch between one
// and several choices. Null is a skipped question.
export type TBookQuizAnswers = Partial<Record<TBookQuizQuestionId, string[] | null>>

export const getSelectedIds = (answers: TBookQuizAnswers, id: TBookQuizQuestionId): string[] =>
  answers[id] ?? []

// In the order chosen. Unknown ids are left out.
export const getSelectedOptions = (
  answers: TBookQuizAnswers,
  questionId: TBookQuizQuestionId
): TBookQuizOption[] =>
  getSelectedIds(answers, questionId).flatMap(
    optionId => getQuestion(questionId).options.find(option => option.id === optionId) ?? []
  )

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

export type TBookQuizGroupOption = TBookQuizOption & { group: TBookQuizGroup }

const hasGroup = (option: TBookQuizOption): option is TBookQuizGroupOption => Boolean(option.group)

// The questions whose answers search on a group.
const GROUP_QUESTIONS: TBookQuizQuestionId[] = ["genre", "mood", "subjects"]

// In question order. Each counts as its own answer.
export const getGroupAnswers = (answers: TBookQuizAnswers): TBookQuizGroupOption[] =>
  GROUP_QUESTIONS.flatMap(questionId => getSelectedOptions(answers, questionId)).filter(hasGroup)

// The colour of the first answer with one, as in the quiz.
export const getBookQuizColor = (groupAnswers: TBookQuizGroupOption[]): TBookQuizColor =>
  groupAnswers.find(option => option.group.color)?.group.color ?? "green"

// Several choices are alternatives: a book has to fit one. A choice without a
// filter, e.g. "Alle aldre", fits every book, so then nothing is filtered.
const getAlternatives = <T>(
  options: TBookQuizOption[],
  getFilter: (option: TBookQuizOption) => T | undefined
): T[] => {
  const filters = options.map(getFilter)
  return filters.every((filter): filter is T => filter !== undefined) ? filters : []
}

// Empty when no age is asked for.
export const getAgeRanges = (answers: TBookQuizAnswers) =>
  getAlternatives(getSelectedOptions(answers, "age"), option => option.ageRange)

// Nothing when none or both are chosen, as the two cover every book.
export const getReadingLevel = (answers: TBookQuizAnswers) => {
  const levels = new Set(
    getAlternatives(getSelectedOptions(answers, "level"), option => option.readingLevel)
  )
  return levels.size === 1 ? [...levels][0] : undefined
}
