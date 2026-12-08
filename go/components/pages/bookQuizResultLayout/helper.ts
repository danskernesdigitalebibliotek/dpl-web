import type { TBookQuizOption } from "@/lib/book-quiz/questions"

type THeroTexts = { leadIn?: string; title?: string; text: string }

// Without answers, worded so it does not sound like the user did wrong.
export const getHeroTexts = (hasAnswers: boolean): THeroTexts =>
  hasAnswers
    ? { leadIn: "Vi tror, du kan lide", text: "Vi har fundet de her bøger til dig" }
    : { title: "Du kan vist lide lidt forskelligt", text: "Vi har fundet nogle forslag til dig" }

// Extras so the burst in the hero is never sparse.
const HERO_EXTRA_EMOJIS = ["📚", "✨", "⭐"]

export const getHeroEmojis = (answers: TBookQuizOption[]) => [
  ...new Set([...answers.flatMap(({ emoji }) => emoji ?? []), ...HERO_EXTRA_EMOJIS]),
]

// The last batch holds what is left.
export const getBatches = <T>(items: T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size)
  )
