import { Metadata } from "next"
import type { SearchParams } from "nuqs/server"

import BookQuizResultLayout from "@/components/pages/bookQuizResultLayout/BookQuizResultLayout"
import { loadBookQuizAnswers } from "@/lib/book-quiz/url"
import { setPageMetadata } from "@/lib/helpers/helper.metadata"

export const metadata: Metadata = setPageMetadata("Dine bogforslag")

type TBookQuizPageProps = { searchParams: Promise<SearchParams> }

// Each section fetches its books on the client. From the quiz they are already
// in the cache.
const BookQuizPage = async ({ searchParams }: TBookQuizPageProps) => {
  const answers = await loadBookQuizAnswers(searchParams)

  return <BookQuizResultLayout answers={answers} />
}

export default BookQuizPage
