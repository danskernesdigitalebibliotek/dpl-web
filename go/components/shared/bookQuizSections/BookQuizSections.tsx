"use client"

import { useQueries, useQueryClient } from "@tanstack/react-query"
import React from "react"

import type { TBookQuizRange } from "@/lib/book-quiz/questions"
import { getSearchWorkPool } from "@/lib/book-quiz/rank"
import {
  type TBookQuizSearch,
  getSearchQueryOptions,
  getShownBookQuizSearches,
} from "@/lib/book-quiz/searches"

import BookQuizSection from "./BookQuizSection"

type TBookQuizSectionsProps = {
  searches: TBookQuizSearch[]
  ageRanges: TBookQuizRange[]
}

// Worked out again as searches come back, as one with too few books lets the
// next one in.
const BookQuizSections = ({ searches, ageRanges }: TBookQuizSectionsProps) => {
  const queryClient = useQueryClient()
  const shownSearches = getShownBookQuizSearches(queryClient, searches)
  const results = useQueries({
    queries: shownSearches.map(({ cql }) => getSearchQueryOptions(cql)),
  })

  return (
    // With CSS, as a section without books renders nothing.
    <div className="divide-foreground/10 divide-y">
      {shownSearches.map((search, index) => (
        <BookQuizSection
          // Starts over with a new search, e.g. when the quiz is retaken here.
          key={search.cql}
          // A fallback is shown as a pill in the title, like an answer.
          answers={search.fallback ? [{ id: search.id, ...search.fallback }] : search.answers}
          isFallback={Boolean(search.fallback)}
          works={getSearchWorkPool(results[index]?.data?.complexSearch.works ?? [], ageRanges)}
          isLoading={results[index]?.isLoading ?? true}
        />
      ))}
    </div>
  )
}

export default BookQuizSections
