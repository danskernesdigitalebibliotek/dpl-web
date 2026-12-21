import type { TBookQuizColor } from "@/lib/book-quiz/groups"

// Sets --quiz-bg and --quiz-shape, registered in globals.css so they can
// transition. Light shade as background, strong as watermark, dark in dark
// mode. Pink's strong shade is 300. Green uses content colours 4 and 5.
export const QUIZ_COLOR_CLASSES: Record<TBookQuizColor, string> = {
  green: `[--quiz-bg:var(--success-green-100)] [--quiz-shape:var(--go-green)]
    dark:[--quiz-shape:var(--success-green-500)]`,
  pink: `[--quiz-bg:var(--content-pink-100)] [--quiz-shape:var(--content-pink-300)]
    dark:[--quiz-shape:var(--content-pink-200)]`,
  blue: `[--quiz-bg:var(--content-blue-100)] [--quiz-shape:var(--content-blue-200)]
    dark:[--quiz-shape:var(--content-blue-300)]`,
  purple: `[--quiz-bg:var(--content-purple-100)] [--quiz-shape:var(--content-purple-200)]
    dark:[--quiz-shape:var(--content-purple-300)]`,
  orange: `[--quiz-bg:var(--content-orange-100)] [--quiz-shape:var(--content-orange-200)]
    dark:[--quiz-shape:var(--content-orange-300)]`,
}

// Without answers, apart from the colours of the answers.
export const QUIZ_EMPTY_COLOR_CLASSES =
  "[--quiz-bg:var(--content-purple-200)] [--quiz-shape:var(--content-purple-300)]"

// The background of a quiz surface, with one of the colour classes above.
export const QUIZ_SURFACE_CLASSES = "bg-(--quiz-bg) dark:bg-background-overlay-solid"
