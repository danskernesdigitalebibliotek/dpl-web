"use client"

import React from "react"

import BookQuizBurst from "@/components/shared/bookQuizModal/BookQuizBurst"
import BookQuizWatermark from "@/components/shared/bookQuizModal/BookQuizWatermark"
import { QUIZ_SURFACE_CLASSES } from "@/components/shared/bookQuizModal/colors"
import { Button } from "@/components/shared/button/Button"
import { cyKeys } from "@/cypress/support/constants"
import type { TBookQuizGroupOption } from "@/lib/book-quiz/answers"
import { cn } from "@/lib/helpers/helper.cn"
import { openModal } from "@/store/modal.store"

// So the burst is never sparse.
const EXTRA_EMOJIS = ["📚", "✨", "⭐"]

type TBookQuizHeroProps = {
  answers: TBookQuizGroupOption[]
  colorClasses: string
}

const BookQuizHero = ({ answers, colorClasses }: TBookQuizHeroProps) => {
  const hasAnswers = answers.length > 0
  // Without answers, worded so it does not sound like the user did wrong.
  const texts = hasAnswers
    ? { leadIn: "Vi tror, du kan lide", text: "Vi har fundet de her bøger til dig" }
    : { title: "Du kan vist lide lidt forskelligt", text: "Vi har fundet nogle forslag til dig" }
  const emojis = [...new Set([...answers.flatMap(({ emoji }) => emoji ?? []), ...EXTRA_EMOJIS])]

  return (
    <div
      className={cn(
        colorClasses,
        QUIZ_SURFACE_CLASSES,
        `relative isolate grid items-center overflow-hidden rounded-xl px-6 pt-6 lg:grid-cols-2
        lg:gap-6 lg:px-10 lg:pt-0`
      )}>
      {/* Behind the girl: below the text on small screens, to the right from lg. */}
      <BookQuizWatermark
        className="-right-[25%] -bottom-[22%] w-[125%] lg:-right-[10%] lg:-bottom-[60%] lg:w-[60%]"
      />
      <div className="text-center lg:py-8 lg:text-left">
        {texts.leadIn && (
          <p className="text-typo-subtitle-md lg:text-typo-subtitle-lg mb-1 lg:mb-2">
            {texts.leadIn}
          </p>
        )}
        {/* The names and emojis of the answers. Screen readers get commas. */}
        <h1
          className="text-typo-heading-2 flex flex-wrap justify-center gap-x-[0.45em]
            lg:justify-start">
          {texts.title ??
            answers.map((option, index) => (
              <span key={option.id} className="whitespace-nowrap">
                {index > 0 && <span className="sr-only">, </span>}
                {option.group.label}
                <span
                  aria-hidden="true"
                  className="ml-[0.2em] inline-block align-[0.06em] text-[0.8em]">
                  {option.emoji}
                </span>
              </span>
            ))}
        </h1>
        <p
          className="text-typo-subtitle-md lg:text-typo-subtitle-lg mx-auto mt-3 max-w-[520px]
            text-balance lg:mx-0 lg:mt-4">
          {texts.text}
          <span aria-hidden="true"> 👇</span>
        </p>
        {/* Also at the end of the page, but here it is seen without scrolling. */}
        <Button
          theme="secondary"
          size="lg"
          className="bg-background mt-6 lg:mt-10"
          data-cy={cyKeys["open-book-quiz-button"]}
          onClick={() => openModal("BookQuizModal", {})}>
          Tag quizzen igen
        </Button>
      </div>
      {/* Room above for the burst. */}
      <div className="flex justify-center self-end pt-16 pb-6 lg:pt-[84px]">
        <BookQuizBurst emojis={emojis} imageClassName="w-32 lg:w-44" />
      </div>
    </div>
  )
}

export default BookQuizHero
