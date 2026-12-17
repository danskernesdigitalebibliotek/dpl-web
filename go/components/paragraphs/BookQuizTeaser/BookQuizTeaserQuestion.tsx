"use client"

import React from "react"

import BookQuizAnswer from "@/components/shared/bookQuizAnswer/BookQuizAnswer"
import { selectOption } from "@/lib/book-quiz/answers"
import { QUESTIONS } from "@/lib/book-quiz/questions"
import { openModal } from "@/store/modal.store"

// How many of the answers are shown.
const OPTION_COUNT = 3

// The first question of the quiz with some of its answers, as a taste of the
// quiz. Choosing an answer opens the quiz with that answer chosen. Shown a
// little smaller than in the quiz, as it is only a taste.
const BookQuizTeaserQuestion = () => {
  const [question] = QUESTIONS

  return (
    <div className="bg-background [zoom:0.9] rounded-xl p-5 text-center shadow-lg">
      <h3 className="text-typo-heading-5">{question.title}</h3>
      <ul className="mt-3 flex flex-wrap justify-center gap-2">
        {question.options.slice(0, OPTION_COUNT).map(option => (
          <li key={option.id}>
            <BookQuizAnswer
              option={option}
              className="px-4"
              onClick={() =>
                openModal("BookQuizModal", {
                  initialAnswers: selectOption({}, question, option.id),
                })
              }
            />
          </li>
        ))}
      </ul>
    </div>
  )
}

export default BookQuizTeaserQuestion
