"use client"

import React from "react"

import BookQuizWatermark from "@/components/shared/bookQuizModal/BookQuizWatermark"
import { QUIZ_COLOR_CLASSES } from "@/components/shared/bookQuizModal/colors"
import { Button } from "@/components/shared/button/Button"
import { cyKeys } from "@/cypress/support/constants"
import { QUESTIONS } from "@/lib/book-quiz/questions"
import { cn } from "@/lib/helpers/helper.cn"
import { openModal } from "@/store/modal.store"

import BookQuizTeaserQuestion from "./BookQuizTeaserQuestion"

// The emojis that burst out of the question. For each: where it sits from the
// top left corner of the question and its size, its tilt (r), how far it moves
// (dx, dy) and when it starts (delay).
//
// From md the question is 390px wide, and the emojis sit at fixed places.
// Below md the question is as wide as the teaser, so they are placed in % of
// its width, the places they have at 300px. The first and the last one are
// then moved in over the question, so they stay clear of the sides of the
// teaser, and on the narrowest screens the planet is moved clear of the ghost.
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

// The way into the book quiz from a page: a heading, what the quiz gives, the
// button that opens it, and its first question as a taste, in the colour the
// quiz opens in. Not a paragraph in the CMS yet, see BasicPageLayout.
//
// Below md the question comes first and fills the width, with the texts and
// the button below it. From md the texts and the button are to the left of
// the question. From xl the teaser is ten columns wide, like the link box.
// The padding is the same on all four sides.
//
// The emojis take up no room of their own. They reach out over the top edge of
// the teaser, so it has more room above it where the page leaves too little.
const BookQuizTeaser = () => (
  <div className="content-container mt-6 lg:mt-0">
    <div className="grid-go">
      <div
        className={cn(
          QUIZ_COLOR_CLASSES.green,
          `relative isolate col-span-full grid items-center gap-6 p-6 md:grid-cols-[1fr_auto]
          md:gap-8 md:p-8 lg:gap-10 lg:p-10 xl:col-span-10 xl:col-start-2`
        )}>
        {/* The colour and the watermark, cut to the rounded corners. On a layer
            of their own, as the emojis reach out over the edge of the teaser.
            The watermark is placed from the top, so its peak stays behind the
            question, and it runs off the bottom right corner as in the quiz. */}
        <div
          className="dark:bg-background-overlay-solid absolute inset-0 -z-10 overflow-hidden
            rounded-xl bg-(--quiz-bg)">
          <BookQuizWatermark
            className="top-[12%] -right-[18%] w-[140%] md:top-[8%] md:-right-[9%] md:w-[70%]"
          />
        </div>
        <div>
          {/* When the heading takes two lines, it breaks before the last word.
              Left to itself the browser breaks after "Find din", which leaves
              a short first line. */}
          <h2 className="text-typo-heading-1 lg:text-typo-heading-2">
            <span className="whitespace-nowrap">Find din næste</span> yndlingsbog
          </h2>
          <p className="text-typo-body-lg mt-1 text-balance lg:mt-2">
            {QUESTIONS.length} spørgsmål. Masser af vildt gode bøger.
          </p>
          <Button
            theme="primary"
            size="lg"
            className="mt-6 w-full sm:w-auto"
            data-cy={cyKeys["open-book-quiz-button"]}
            onClick={() => openModal("BookQuizModal", {})}>
            Tag quizzen
          </Button>
        </div>
        {/* Shown first below md. The heading stays first in the markup, so the
            headings come in order for screen readers. The emojis are tilted
            with the question, and are shown in front of it, so none of them is
            hidden where it reaches in over a corner. The margins are the room
            the tilt takes: it moves the corners of the question out, about 2%
            of its width up and down and a little to the sides. With them the
            question is as far from the edges of the teaser as the padding
            says. */}
        <div
          className="relative order-first mx-1 my-[2%] rotate-[2.5deg] md:order-none md:my-2
            md:w-[390px]">
          {/* Reduced motion keeps them still, with their tilt. */}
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
