import React from "react"

import { type TBookQuizAnswers, getAgeRanges, getGroupAnswers } from "@/lib/book-quiz/answers"
import { getBookQuizSearches } from "@/lib/book-quiz/searches"

import BookQuizHero from "./BookQuizHero"
import BookQuizRetakeBox from "./BookQuizRetakeBox"
import BookQuizSections from "./BookQuizSections"
import { getResultColorClasses } from "./helper"

type TBookQuizResultLayoutProps = {
  answers: TBookQuizAnswers
}

const BookQuizResultLayout = ({ answers }: TBookQuizResultLayoutProps) => {
  const groupAnswers = getGroupAnswers(answers)
  const colorClasses = getResultColorClasses(groupAnswers)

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
