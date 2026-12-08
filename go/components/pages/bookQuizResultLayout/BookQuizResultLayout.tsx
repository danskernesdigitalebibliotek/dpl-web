import React from "react"

import BookQuizHero from "@/components/shared/bookQuizHero/BookQuizHero"
import {
  QUIZ_COLOR_CLASSES,
  QUIZ_EMPTY_COLOR_CLASSES,
} from "@/components/shared/bookQuizModal/colors"
import BookQuizRetakeBox from "@/components/shared/bookQuizRetakeBox/BookQuizRetakeBox"
import BookQuizSections from "@/components/shared/bookQuizSections/BookQuizSections"
import {
  type TBookQuizAnswers,
  getAgeRanges,
  getBookQuizColor,
  getGroupAnswers,
} from "@/lib/book-quiz/answers"
import { getBookQuizSearches } from "@/lib/book-quiz/searches"

type TBookQuizResultLayoutProps = {
  answers: TBookQuizAnswers
}

const BookQuizResultLayout = ({ answers }: TBookQuizResultLayoutProps) => {
  const groupAnswers = getGroupAnswers(answers)
  // Without answers, a colour of its own.
  const colorClasses =
    groupAnswers.length > 0
      ? QUIZ_COLOR_CLASSES[getBookQuizColor(groupAnswers)]
      : QUIZ_EMPTY_COLOR_CLASSES

  return (
    <div className="content-container space-y-grid-gap-3">
      {/* Keyed, so the burst plays again when the quiz is retaken here. */}
      <BookQuizHero
        key={JSON.stringify(answers)}
        answers={groupAnswers}
        colorClasses={colorClasses}
      />
      <BookQuizSections searches={getBookQuizSearches(answers)} ageRanges={getAgeRanges(answers)} />
      <BookQuizRetakeBox colorClasses={colorClasses} />
    </div>
  )
}

export default BookQuizResultLayout
