"use client"

import { useQueries, useQueryClient } from "@tanstack/react-query"
import React from "react"

import type { TBookQuizRange } from "@/lib/book-quiz/questions"
import { sortByAgeFit } from "@/lib/book-quiz/rank"
import {
  type TBookQuizSearch,
  getSearchQueryOptions,
  getShownSearchesFromCache,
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
  const shownSearches = getShownSearchesFromCache(queryClient, searches)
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
          options={search.options}
          isFallback={search.isFallback}
          works={sortByAgeFit(results[index]?.data?.complexSearch.works ?? [], ageRanges)}
          isLoading={results[index]?.isLoading ?? true}
        />
      ))}
    </div>
  )
}

export default BookQuizSections
