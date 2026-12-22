import React from "react"

import type { TBookQuizQuestion } from "@/lib/book-quiz/questions"

import BookQuizMultiChoice from "./BookQuizMultiChoice"
import BookQuizSingleChoice from "./BookQuizSingleChoice"

type TBookQuizQuestionProps = {
  question: TBookQuizQuestion
  selectedIds: string[]
  onSelect: (optionId: string) => void
}

const BookQuizQuestion = ({ question, selectedIds, onSelect }: TBookQuizQuestionProps) => (
  <div className="flex flex-col items-center gap-[clamp(12px,3dvh,24px)] text-center">
    <h2 className="text-typo-heading-3 lg:text-typo-heading-2">{question.title}</h2>
    {question.multi ? (
      <BookQuizMultiChoice
        options={question.options}
        selectedIds={selectedIds}
        onSelect={onSelect}
      />
    ) : (
      <BookQuizSingleChoice
        options={question.options}
        selectedIds={selectedIds}
        onSelect={onSelect}
      />
    )}
  </div>
)

export default BookQuizQuestion
