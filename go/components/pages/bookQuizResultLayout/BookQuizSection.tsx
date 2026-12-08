"use client"

import { AnimatePresence } from "framer-motion"
import React, { useState } from "react"

import SearchResults, {
  SearchResultsSkeleton,
} from "@/components/pages/searchPageLayout/SearchResults"
import { Button, buttonVariants } from "@/components/shared/button/Button"
import { cyKeys } from "@/cypress/support/constants"
import type { TBookQuizOption } from "@/lib/book-quiz/questions"
import { BOOKS_PER_ROW } from "@/lib/book-quiz/rank"
import type { WorkTeaserSearchPageFragment } from "@/lib/graphql/generated/fbi/graphql"
import { cn } from "@/lib/helpers/helper.cn"

type TBookQuizSectionProps = {
  // Shown as the title.
  answers: TBookQuizOption[]
  isFallback?: boolean
  cql: string
  // Best first.
  works: WorkTeaserSearchPageFragment[]
  isLoading: boolean
}

const BookQuizSection = ({
  answers,
  isFallback = false,
  cql,
  works,
  isLoading,
}: TBookQuizSectionProps) => {
  // One row at a time. "Vis flere bøger" swaps in the next and starts over after
  // the last. Tied to the search, so a retaken quiz starts from the first row.
  const batches = Array.from({ length: Math.ceil(works.length / BOOKS_PER_ROW) }, (_, index) =>
    works.slice(index * BOOKS_PER_ROW, (index + 1) * BOOKS_PER_ROW)
  )
  const [shown, setShown] = useState<{ cql: string; batch: number }>()
  const batch = shown?.cql === cql ? shown.batch : 0
  const canShowMore = batches.length > 1
  const showMore = () => setShown({ cql, batch: (batch + 1) % batches.length })

  if (!isLoading && works.length === 0) return null

  return (
    <section
      className="py-grid-gap-2 space-y-6 first:pt-0 last:pb-0 lg:space-y-8"
      data-cy={cyKeys["book-quiz-section"]}>
      {/* Look like the quiz's answer buttons, but are not clickable. */}
      <h2 className="text-typo-heading-4 flex flex-wrap items-center gap-2 lg:gap-3">
        <span className="w-full lg:w-auto">
          {isFallback ? "Måske kan du lide" : "Fordi du valgte"}
        </span>
        {answers.map((option, index) => (
          // Keeps the plus with the next answer, so no line ends with one.
          <span key={option.id} className="flex max-w-full items-center gap-2 lg:gap-3">
            {index > 0 && <span>+</span>}
            <span
              className={cn(
                buttonVariants({ variant: "option" }),
                "pointer-events-none min-h-10 gap-2 px-4 lg:min-h-[44px] lg:gap-3 lg:px-8"
              )}>
              {option.emoji && (
                <span aria-hidden="true" className="text-[22px] leading-none lg:text-[28px]">
                  {option.emoji}
                </span>
              )}
              {option.label}
            </span>
          </span>
        ))}
      </h2>
      {isLoading ? (
        <SearchResultsSkeleton count={BOOKS_PER_ROW} columns={BOOKS_PER_ROW} />
      ) : (
        // Keyed by the batch, so the books leave before the next ones come in.
        <AnimatePresence mode="wait">
          <SearchResults
            key={`${cql}-${batch}`}
            works={batches[batch] ?? []}
            columns={BOOKS_PER_ROW}
            animated
          />
        </AnimatePresence>
      )}
      {canShowMore && (
        <div className="flex justify-center">
          <Button
            variant="icon-text"
            theme="secondary"
            icon="shuffle"
            className="bg-background"
            data-cy={cyKeys["book-quiz-more-button"]}
            onClick={showMore}>
            Vis flere bøger
          </Button>
        </div>
      )}
    </section>
  )
}

export default BookQuizSection
