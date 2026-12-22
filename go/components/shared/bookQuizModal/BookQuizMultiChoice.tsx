"use client"

import React, { useEffect, useRef } from "react"

import BookQuizAnswer from "@/components/shared/bookQuizAnswer/BookQuizAnswer"
import type { TBookQuizOption } from "@/lib/book-quiz/questions"
import { cn } from "@/lib/helpers/helper.cn"

import { useHopAnimation } from "./useHopAnimation"

type TBookQuizMultiChoiceProps = {
  options: TBookQuizOption[]
  selectedIds: string[]
  onSelect: (optionId: string) => void
}

// Each answer has a place on the left and a dashed one on the right in the
// same row. "No answer" stands below them.
const BookQuizMultiChoice = ({ options, selectedIds, onSelect }: TBookQuizMultiChoiceProps) => {
  const groups = options.filter(option => !option.isNone)
  const noneOption = options.find(option => option.isNone)
  const noneId = noneOption?.id
  const { scope, hop, place } = useHopAnimation()
  const previousIds = useRef<string[] | null>(null)

  // A chosen answer hops to the right and an unchosen one back, one at a time
  // when "no answer" clears them. "No answer" hops on the spot.
  useEffect(() => {
    const previous = previousIds.current
    previousIds.current = selectedIds
    const isChosen = (id: string) => selectedIds.includes(id)
    if (!previous) {
      groups.filter(({ id }) => isChosen(id)).forEach(({ id }) => place(id, 1))
      return
    }
    const wasChosen = (id: string) => previous.includes(id)
    const isCleared = Boolean(noneId && isChosen(noneId) && !wasChosen(noneId))
    groups
      .filter(({ id }) => wasChosen(id) && !isChosen(id))
      .forEach(({ id }, index) => hop(id, 1, 0, isCleared ? 0.12 + index * 0.07 : 0))
    groups.filter(({ id }) => isChosen(id) && !wasChosen(id)).forEach(({ id }) => hop(id, 0, 1))
    if (noneId && isChosen(noneId) !== wasChosen(noneId)) hop(noneId, 0, 0)
  }, [groups, hop, noneId, place, selectedIds])

  // Shared with the place, so the two have the same size.
  const answerClasses = "h-full min-h-0 w-full gap-2 px-3 py-0 sm:gap-3 sm:px-8"

  return (
    <div ref={scope} className="flex w-full flex-col items-center gap-[clamp(12px,3dvh,24px)]">
      {/* The answer stays in its left cell and is moved by its hop, so focus
          stays on it. The cells have padding instead of a gap, so a move of
          100 % lands in the other cell. From sm the columns are as wide as the
          widest answer, so all answers get that width. */}
      <ul
        className="grid w-full auto-rows-[minmax(clamp(32px,5.5dvh,44px),auto)] grid-cols-2
          gap-y-[clamp(4px,1dvh,12px)] sm:grid-cols-[repeat(2,auto)] sm:justify-center">
        {groups.map((option, index) => (
          <React.Fragment key={option.id}>
            {/* The place is the answer itself, drawn as a dashed outline
                without its content, so it has the answer's size. */}
            <li
              aria-hidden="true"
              className="col-start-2 px-2 sm:px-4"
              style={{ gridRow: index + 1 }}>
              <BookQuizAnswer
                option={option}
                className={cn(
                  answerClasses,
                  `border-2 border-dashed bg-transparent text-transparent shadow-none
                  [&>span]:invisible`
                )}
              />
            </li>
            <li
              data-hop-id={option.id}
              className="col-start-1 px-2 sm:px-4"
              style={{ gridRow: index + 1 }}>
              <BookQuizAnswer
                option={option}
                isSelected={selectedIds.includes(option.id)}
                className={answerClasses}
                onClick={() => onSelect(option.id)}
              />
            </li>
          </React.Fragment>
        ))}
      </ul>
      {noneOption && (
        <div data-hop-id={noneOption.id}>
          <BookQuizAnswer
            option={noneOption}
            isSelected={selectedIds.includes(noneOption.id)}
            className="h-[clamp(32px,5.5dvh,44px)] min-h-0 gap-2 px-3 py-0 sm:gap-3 sm:px-8"
            onClick={() => onSelect(noneOption.id)}
          />
        </div>
      )}
    </div>
  )
}

export default BookQuizMultiChoice
