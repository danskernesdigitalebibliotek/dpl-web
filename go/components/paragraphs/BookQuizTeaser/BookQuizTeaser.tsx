"use client"

import React from "react"

import BookQuizWatermark from "@/components/shared/bookQuizModal/BookQuizWatermark"
import { QUIZ_COLOR_CLASSES } from "@/components/shared/bookQuizModal/colors"
import { Button } from "@/components/shared/button/Button"
import { cyKeys } from "@/cypress/support/constants"
import { GoBookQuizFragment as ParagraphGoBookQuiz } from "@/lib/graphql/generated/dpl-cms/graphql"
import { cn } from "@/lib/helpers/helper.cn"
import { openModal } from "@/store/modal.store"

import BookQuizTeaserQuestion from "./BookQuizTeaserQuestion"

// Over the top edge of the question. In % of its width below md, in px from md.
const EMOJIS = [
  {
    emoji: "📚",
    position: `-top-[34px] -left-[10px] text-[32px] md:-top-[30px] md:-left-[34px]
      md:text-[34px]`,
    r: -18,
    dx: -4,
    dy: -6,
    delay: 0,
  },
  {
    emoji: "✨",
    position: "-top-[56px] left-[18.67%] text-[26px] md:-top-[52px] md:left-[82px] md:text-[28px]",
    r: 10,
    dx: 2,
    dy: -8,
    delay: 0.4,
  },
  {
    emoji: "😂",
    position: `-top-[66px] left-[42.67%] text-[36px] md:-top-[60px] md:left-[186px]
      md:text-[38px]`,
    r: -6,
    dx: 0,
    dy: -7,
    delay: 0.9,
  },
  {
    emoji: "🪐",
    position: `-top-[52px] left-[70.67%] max-[359px]:left-[64%] text-[32px] md:-top-[46px] md:left-[298px]
      md:text-[34px]`,
    r: 14,
    dx: 4,
    dy: -6,
    delay: 1.3,
  },
  {
    emoji: "👻",
    position: `-top-[24px] left-[calc(100%-34px)] text-[30px] md:-top-[8px] md:left-[366px]
      md:text-[32px]`,
    r: 20,
    dx: 7,
    dy: -3,
    delay: 0.7,
  },
]

type TBookQuizTeaserProps = {
  title: ParagraphGoBookQuiz["title"]
  subtitle: ParagraphGoBookQuiz["subtitle"]
  buttonText: ParagraphGoBookQuiz["buttonText"]
}

// The way into the book quiz, with its first question as a taste.
const BookQuizTeaser = ({ title, subtitle, buttonText }: TBookQuizTeaserProps) => (
  <div className="content-container mt-6 lg:mt-0">
    <div className="grid-go">
      <div
        className={cn(
          QUIZ_COLOR_CLASSES.green,
          `relative isolate col-span-full grid items-center gap-6 p-6 md:grid-cols-[1fr_auto]
          md:gap-8 md:p-8 lg:gap-10 lg:p-10 xl:col-span-10 xl:col-start-2`
        )}>
        {/* On its own layer, so the emojis can reach out over the edge. */}
        <div
          className="dark:bg-background-overlay-solid absolute inset-0 -z-10 overflow-hidden
            rounded-xl bg-(--quiz-bg)">
          <BookQuizWatermark
            className="top-[12%] -right-[18%] w-[140%] md:top-[8%] md:-right-[9%] md:w-[70%]"
          />
        </div>
        <div>
          <h2 className="text-typo-heading-1 lg:text-typo-heading-2 text-balance">{title}</h2>
          <p className="text-typo-body-lg mt-1 text-balance lg:mt-2">{subtitle}</p>
          <Button
            theme="primary"
            size="lg"
            className="mt-6 w-full sm:w-auto"
            data-cy={cyKeys["open-book-quiz-button"]}
            onClick={() => openModal("BookQuizModal", {})}>
            {buttonText}
          </Button>
        </div>
        {/* First below md. The margins make room for the tilt. */}
        <div
          className="relative order-first mx-1 my-[2%] rotate-[2.5deg] md:order-none md:my-2
            md:w-[390px]">
          {EMOJIS.map(({ emoji, position, r, dx, dy, delay }) => (
            <span
              key={emoji}
              aria-hidden="true"
              className={cn(
                `animate-float pointer-events-none absolute [transform:rotate(var(--r))]
                leading-none [filter:drop-shadow(0_3px_4px_var(--shadow-2))]
                motion-reduce:animate-none`,
                position
              )}
              style={
                {
                  "--r": `${r}deg`,
                  "--dx": `${dx}px`,
                  "--dy": `${dy}px`,
                  animationDelay: `${delay}s`,
                } as React.CSSProperties
              }>
              {emoji}
            </span>
          ))}
          <BookQuizTeaserQuestion />
        </div>
      </div>
    </div>
  </div>
)

export default BookQuizTeaser
