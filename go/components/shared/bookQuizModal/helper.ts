import type { TBookQuizAnswers } from "@/lib/book-quiz/answers"
import type { TBookQuizColor } from "@/lib/book-quiz/groups"
import {
  QUESTIONS,
  type TBookQuizQuestion,
  type TBookQuizQuestionId,
} from "@/lib/book-quiz/questions"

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

export type TBookQuizContentColor = Exclude<TBookQuizColor, "green">

const CONTENT_COLORS: TBookQuizContentColor[] = ["orange", "blue", "purple", "pink"]

// Without the quiz's own colour, so the shapes stand out.
export const getLoadingColors = (color: TBookQuizColor) =>
  CONTENT_COLORS.filter(contentColor => contentColor !== color)
