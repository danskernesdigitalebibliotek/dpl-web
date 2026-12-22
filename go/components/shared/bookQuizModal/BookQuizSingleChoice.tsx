"use client"

import React, { useEffect, useRef } from "react"

import BookQuizAnswer from "@/components/shared/bookQuizAnswer/BookQuizAnswer"
import type { TBookQuizOption } from "@/lib/book-quiz/questions"

import { useHopAnimation } from "./useHopAnimation"

type TBookQuizSingleChoiceProps = {
  options: TBookQuizOption[]
  selectedIds: string[]
  onSelect: (optionId: string) => void
}

const BookQuizSingleChoice = ({ options, selectedIds, onSelect }: TBookQuizSingleChoiceProps) => {
  const { scope, hop } = useHopAnimation()
  const previousIds = useRef(selectedIds)

  // The chosen answer hops on the spot.
  useEffect(() => {
    const previous = previousIds.current
    previousIds.current = selectedIds
    selectedIds.filter(id => !previous.includes(id)).forEach(id => hop(id, 0, 0))
  }, [hop, selectedIds])

  return (
    // Two columns on small screens, so all options fit. A little further from
    // the heading on large screens.
    <ul
      ref={scope}
      className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:justify-center
        sm:gap-x-3 sm:gap-y-[clamp(6px,1.5dvh,12px)] lg:mt-4">
      {options.map(option => (
        <li key={option.id} data-hop-id={option.id} className="last:odd:col-span-2">
          <BookQuizAnswer
            option={option}
            isSelected={selectedIds.includes(option.id)}
            className="h-full w-full gap-2 px-3 sm:h-auto sm:w-auto sm:gap-3 sm:px-8"
            onClick={() => onSelect(option.id)}
          />
        </li>
      ))}
    </ul>
  )
}

export default BookQuizSingleChoice
