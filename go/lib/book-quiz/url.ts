import { createLoader, createSerializer, parseAsArrayOf, parseAsStringLiteral } from "nuqs/server"

import { getOptionIds } from "./questions"

// Option ids, never CQL, so the page can be shared and reloaded. Unknown ids
// are ignored.
const bookQuizParsers = {
  genre: parseAsArrayOf(parseAsStringLiteral(getOptionIds("genre"))),
  mood: parseAsArrayOf(parseAsStringLiteral(getOptionIds("mood"))),
  subjects: parseAsArrayOf(parseAsStringLiteral(getOptionIds("subjects"))),
  age: parseAsArrayOf(parseAsStringLiteral(getOptionIds("age"))),
  level: parseAsArrayOf(parseAsStringLiteral(getOptionIds("level"))),
}

export const loadBookQuizAnswers = createLoader(bookQuizParsers)
export const serializeBookQuizAnswers = createSerializer(bookQuizParsers)
