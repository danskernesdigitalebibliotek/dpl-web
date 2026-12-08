import { Metadata } from "next"
import type { SearchParams } from "nuqs/server"

import BookQuizResultLayout from "@/components/pages/bookQuizResultLayout/BookQuizResultLayout"
import { loadBookQuizAnswers } from "@/lib/book-quiz/url"
import { setPageMetadata } from "@/lib/helpers/helper.metadata"

export const metadata: Metadata = setPageMetadata("Dine bogforslag")

type TBookQuizPageProps = { searchParams: Promise<SearchParams> }

// The books are fetched on the client by each section. Coming from the quiz,
// the modal has already put them in the query cache, so they show at once.
const BookQuizPage = async ({ searchParams }: TBookQuizPageProps) => {
  const answers = await loadBookQuizAnswers(searchParams)

  return <BookQuizResultLayout answers={answers} />
}

export default BookQuizPage
