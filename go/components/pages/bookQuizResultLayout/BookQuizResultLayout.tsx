import React from "react"

import BookQuizBurst from "@/components/shared/bookQuizModal/BookQuizBurst"
import BookQuizWatermark from "@/components/shared/bookQuizModal/BookQuizWatermark"
import {
  QUIZ_COLOR_CLASSES,
  QUIZ_EMPTY_COLOR_CLASSES,
} from "@/components/shared/bookQuizModal/colors"
import {
  type TBookQuizAnswers,
  getBookQuizColor,
  getBookQuizProfile,
  getGroupAnswers,
} from "@/lib/book-quiz/profile"
import { getBookQuizSearches } from "@/lib/book-quiz/searches"
import { cn } from "@/lib/helpers/helper.cn"

import BookQuizSections from "./BookQuizSections"
import OpenBookQuizButton from "./OpenBookQuizButton"
import { getHeroEmojis, getHeroTexts } from "./helper"

type TBookQuizResultLayoutProps = {
  answers: TBookQuizAnswers
}

const BookQuizResultLayout = ({ answers }: TBookQuizResultLayoutProps) => {
  const profile = getBookQuizProfile(answers)
  const searches = getBookQuizSearches(answers)
  // Without genre, mood or subjects there is nothing to search for, e.g. when
  // every question is answered with its "no answer", or the page is opened from
  // an old or broken link. The searches are then the fallbacks, and the hero also
  // holds the way back into the quiz. With answers the hero only points at the
  // books. Either way the way back into the quiz comes after them.
  const groupAnswers = getGroupAnswers(answers)
  const hasAnswers = groupAnswers.length > 0
  const texts = getHeroTexts(hasAnswers)
  const colorClasses = hasAnswers
    ? QUIZ_COLOR_CLASSES[getBookQuizColor(profile)]
    : QUIZ_EMPTY_COLOR_CLASSES

  return (
    <div className="content-container space-y-grid-gap-3">
      {/* The quiz's colour and watermark, with the girl from the quiz and the
          user's answers bursting out of her book. */}
      <div
        className={cn(
          colorClasses,
          `dark:bg-background-overlay-solid relative isolate grid items-center overflow-hidden
          rounded-xl bg-(--quiz-bg) px-6 pt-6 lg:grid-cols-2 lg:gap-6 lg:px-10 lg:pt-0`
        )}>
        {/* Behind the girl: below the text on small screens, to the right from lg. */}
        <BookQuizWatermark
          className="-right-[25%] -bottom-[22%] w-[125%] lg:-right-[10%] lg:-bottom-[60%]
            lg:w-[60%]"
        />
        {/* Grouped by distance: the lead-in sits close to the heading it
            belongs to, the text a little further away, the button furthest.
            Centred above the girl on small screens, beside her from lg. */}
        <div className="text-center lg:py-8 lg:text-left">
          {texts.leadIn && (
            <p className="text-typo-subtitle-md lg:text-typo-subtitle-lg mb-1 lg:mb-2">
              {texts.leadIn}
            </p>
          )}
          {/* With answers, the heading is what they stand for: the name of each
              answer's group followed by its emoji, e.g. "Spænding 💣 Sjov 😂".
              The emoji sits close to its name and stays on the same line, and
              is a little smaller than the letters, as emojis look bigger. The
              names are only parted by space; a screen reader gets commas. */}
          <h1
            className="text-typo-heading-2 flex flex-wrap justify-center gap-x-[0.45em]
              lg:justify-start">
            {texts.title ??
              groupAnswers.map((option, index) => (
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
          {/* Set like the lead-in, so the two frame the heading and read as one
              message with it. */}
          <p
            className="text-typo-subtitle-md lg:text-typo-subtitle-lg mx-auto mt-3 max-w-[520px]
              text-balance lg:mx-0 lg:mt-4">
            {texts.text}
            <span aria-hidden="true"> 👇</span>
          </p>
          {!hasAnswers && (
            <OpenBookQuizButton theme="secondary" className="bg-background mt-6 lg:mt-10">
              Tag quizzen igen
            </OpenBookQuizButton>
          )}
        </div>
        {/* Room above for the burst, and below so the book does not sit on the
            edge. The photo is small, so the hero stays low and the first books
            show below it without scrolling. */}
        <div className="flex justify-center self-end pt-16 pb-6 lg:pt-[84px]">
          {/* Keyed by the searches, so the burst plays again when the quiz is
              retaken from this page, where only the query changes. */}
          <BookQuizBurst
            key={searches.map(search => search.cql).join("|")}
            emojis={getHeroEmojis(groupAnswers)}
            imageClassName="w-32 lg:w-44"
          />
        </div>
      </div>
      <BookQuizSections searches={searches} ageRanges={profile.ageRanges} />
      {/* After the books: the offer to take the quiz again, in the colours of
          the hero. Side by side from lg. */}
      <div
        className={cn(
          colorClasses,
          `dark:bg-background-overlay-solid relative isolate flex flex-col items-center gap-6
          overflow-hidden rounded-xl bg-(--quiz-bg) px-6 py-8 text-center lg:flex-row
          lg:justify-between lg:px-10 lg:py-10 lg:text-left`
        )}>
        <BookQuizWatermark
          className="-right-[20%] -bottom-[90%] w-[70%] lg:-right-[4%] lg:-bottom-[150%] lg:w-[34%]"
        />
        <div>
          <h2 className="text-typo-heading-3">Fandt du ikke noget, der passer til dig?</h2>
          <p className="text-typo-body-lg mt-2">Tag quizzen igen og få nye forslag.</p>
        </div>
        <OpenBookQuizButton theme="secondary" className="bg-background shrink-0">
          Tag quizzen igen
        </OpenBookQuizButton>
      </div>
    </div>
  )
}

export default BookQuizResultLayout
