"use client"

import { useQueries, useQueryClient } from "@tanstack/react-query"
import React from "react"

import {
  getSearchQueryOptions,
  getShownBookQuizSearches,
} from "@/components/shared/bookQuizModal/helper"
import type { TBookQuizRange } from "@/lib/book-quiz/questions"
import { getSearchWorkPool } from "@/lib/book-quiz/rank"
import type { TBookQuizSearch } from "@/lib/book-quiz/searches"

import BookQuizSection from "./BookQuizSection"

type TBookQuizSectionsProps = {
  searches: TBookQuizSearch[]
  ageRanges: TBookQuizRange[]
}

// Searches for the books and shows one section per search, but no more than the
// page has room for. The shown searches are worked out again each time a search
// comes back, as a search with too few books lets the next search in. Coming from
// the quiz, the modal has already put the books in the query cache.
const BookQuizSections = ({ searches, ageRanges }: TBookQuizSectionsProps) => {
  const queryClient = useQueryClient()
  const shownSearches = getShownBookQuizSearches(queryClient, searches)
  const results = useQueries({
    queries: shownSearches.map(({ cql }) => getSearchQueryOptions(cql)),
  })

  return (
    // A line between the sections, with the same space on both sides. Drawn
    // with CSS, as a section without books is not rendered.
    <div className="divide-foreground/10 divide-y">
      {shownSearches.map((search, index) => (
        <BookQuizSection
          key={search.id}
          // A fallback is shown as a pill in the title, like an answer.
          answers={search.fallback ? [{ id: search.id, ...search.fallback }] : search.answers}
          isFallback={Boolean(search.fallback)}
          cql={search.cql}
          works={getSearchWorkPool(results[index]?.data?.complexSearch.works ?? [], ageRanges)}
          isLoading={results[index]?.isLoading ?? true}
        />
      ))}
    </div>
  )
}

export default BookQuizSections
