import React, { useEffect, useRef } from "react"

import BookQuizAnswer from "@/components/shared/bookQuizAnswer/BookQuizAnswer"
import type { TBookQuizQuestion } from "@/lib/book-quiz/questions"

type TBookQuizQuestionProps = {
  question: TBookQuizQuestion
  isCurrent: boolean
  selectedIds: string[]
  onSelect: (optionId: string) => void
}

const BookQuizQuestion = ({
  question,
  isCurrent,
  selectedIds,
  onSelect,
}: TBookQuizQuestionProps) => {
  const headingRef = useRef<HTMLHeadingElement>(null)
  // Focus moves to the question when it opens, so screen readers read it.
  useEffect(() => {
    if (isCurrent) headingRef.current?.focus()
  }, [isCurrent])

  return (
    <div className="flex flex-col items-center gap-[clamp(12px,3dvh,24px)] text-center">
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="text-typo-heading-3 lg:text-typo-heading-2 outline-hidden">
        {question.title}
      </h2>
      {question.multi && <p className="text-typo-body-lg">Vælg en eller flere</p>}
      {/* Two columns on small screens, so all options fit. */}
      <ul
        className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:justify-center
          sm:gap-x-3 sm:gap-y-[clamp(6px,1.5dvh,12px)]">
        {question.options.map(option => (
          <li key={option.id} className="last:odd:col-span-2">
            <BookQuizAnswer
              option={option}
              isSelected={selectedIds.includes(option.id)}
              className="h-full w-full gap-2 px-3 sm:h-auto sm:w-auto sm:gap-3 sm:px-8"
              onClick={() => onSelect(option.id)}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}

export default BookQuizQuestion
