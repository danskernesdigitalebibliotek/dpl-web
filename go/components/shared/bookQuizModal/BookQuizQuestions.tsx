import { motion } from "framer-motion"
import React from "react"

import { type TBookQuizAnswers, getSelectedIds } from "@/lib/book-quiz/answers"
import { QUESTIONS, type TBookQuizQuestion } from "@/lib/book-quiz/questions"

import BookQuizQuestion from "./BookQuizQuestion"

type TBookQuizQuestionsProps = {
  // Index of the question shown.
  current: number
  answers: TBookQuizAnswers
  onSelect: (question: TBookQuizQuestion, optionId: string) => void
}

// All questions share one cell and are centred in it, so a taller question
// reaches further up and down.
const BookQuizQuestions = ({ current, answers, onSelect }: TBookQuizQuestionsProps) => (
  <div className="grid flex-1 items-center">
    {QUESTIONS.map((question, index) => {
      const isCurrent = index === current
      return (
        <motion.div
          key={question.id}
          className="col-start-1 row-start-1"
          // The hidden questions can't be reached by keyboard or screen reader.
          inert={!isCurrent}
          initial={false}
          animate={{ opacity: isCurrent ? 1 : 0, x: isCurrent ? 0 : index < current ? -16 : 16 }}
          transition={
            isCurrent
              ? { duration: 0.22, delay: 0.1, ease: "easeOut" }
              : { duration: 0.12, ease: "easeIn" }
          }>
          <BookQuizQuestion
            question={question}
            selectedIds={getSelectedIds(answers, question.id)}
            onSelect={optionId => onSelect(question, optionId)}
          />
        </motion.div>
      )
    })}
  </div>
)

export default BookQuizQuestions
