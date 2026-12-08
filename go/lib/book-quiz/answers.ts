import type { TBookQuizColor, TBookQuizGroup } from "./groups"
import { type TBookQuizOption, type TBookQuizQuestionId, getQuestion } from "./questions"

// Option ids per question. Always a list, so a question can switch between one
// and several choices. Null is a skipped question.
export type TBookQuizAnswers = Partial<Record<TBookQuizQuestionId, string[] | null>>

// Unknown ids are left out.
const getOptions = (
  answers: TBookQuizAnswers,
  questionId: TBookQuizQuestionId
): TBookQuizOption[] =>
  (answers[questionId] ?? []).flatMap(
    optionId => getQuestion(questionId).options.find(option => option.id === optionId) ?? []
  )

export type TBookQuizGroupOption = TBookQuizOption & { group: TBookQuizGroup }

const hasGroup = (option: TBookQuizOption): option is TBookQuizGroupOption => Boolean(option.group)

// The questions whose answers search on a group.
const GROUP_QUESTIONS: TBookQuizQuestionId[] = ["genre", "mood", "subjects"]

// In question order. Each counts as its own answer.
export const getGroupAnswers = (answers: TBookQuizAnswers): TBookQuizGroupOption[] =>
  GROUP_QUESTIONS.flatMap(questionId => getOptions(answers, questionId)).filter(hasGroup)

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
  getAlternatives(getOptions(answers, "age"), option => option.ageRange)

// Nothing when none or both are chosen, as the two cover every book.
export const getReadingLevel = (answers: TBookQuizAnswers) => {
  const levels = new Set(
    getAlternatives(getOptions(answers, "level"), option => option.readingLevel)
  )
  return levels.size === 1 ? [...levels][0] : undefined
}
