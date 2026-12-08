import {
  ANIMALS,
  CLIMATE,
  FANTASY,
  FRIENDS,
  FUNNY,
  GAMING,
  HISTORY,
  HORROR,
  NONFICTION,
  ROMANCE,
  SCIFI,
  SPORT,
  THRILLER,
} from "./groups"
import type { TBookQuizGroup } from "./groups"

// In the order they are asked. The ids are the keys and values in the result
// page URL. An option maps to a group, an age range or a reading level, or to
// nothing as the "no answer" of its question.

export type TBookQuizRange = [number, number]

// FBI only marks easy-to-read books, so "advanced" is every book without it.
export type TBookQuizReadingLevel = "easy" | "advanced"

export type TBookQuizOption = {
  id: string
  label: string
  emoji?: string
  group?: TBookQuizGroup
  ageRange?: TBookQuizRange
  readingLevel?: TBookQuizReadingLevel
  // The "no answer". In a multi question it clears the other choices.
  isNone?: boolean
}

export type TBookQuizQuestionId = "genre" | "mood" | "subjects" | "age" | "level"

export type TBookQuizQuestion = {
  id: TBookQuizQuestionId
  title: string
  // Several options can be chosen. For genre, mood and subjects each extra
  // answer doubles the number of searches.
  multi?: boolean
  options: TBookQuizOption[]
}

export const QUESTIONS: TBookQuizQuestion[] = [
  {
    id: "genre",
    title: "Hvilken rejse vil du helst ud på?",
    options: [
      { id: "genre-thriller", label: "Ud på en vild mission", emoji: "💣", group: THRILLER },
      { id: "genre-fantasy", label: "Ride på en enhjørning", emoji: "🦄", group: FANTASY },
      { id: "genre-friends", label: "På tur med vennerne", emoji: "👨‍👩‍👧‍👦", group: FRIENDS },
      {
        id: "genre-nonfiction",
        label: "På opdagelse i laboratoriet",
        emoji: "🧪",
        group: NONFICTION,
      },
      {
        id: "genre-scifi",
        label: "På rejse til en fremmed planet",
        emoji: "🪐",
        group: SCIFI,
      },
      {
        id: "genre-history",
        label: "På en tidsrejse tilbage i tiden",
        emoji: "🕰️",
        group: HISTORY,
      },
      { id: "genre-any", label: "Jeg aner det ikke", emoji: "🙃", isNone: true },
    ],
  },
  {
    id: "mood",
    title: "Hvad går du efter?",
    options: [
      { id: "mood-funny", label: "Et godt grin", emoji: "😂", group: FUNNY },
      { id: "mood-horror", label: "Gys", emoji: "🧟", group: HORROR },
      { id: "mood-romance", label: "Romantik", emoji: "💘", group: ROMANCE },
      { id: "mood-any", label: "Det er forskelligt", emoji: "🍭", isNone: true },
    ],
  },
  {
    id: "subjects",
    title: "Hvad synes du er mest spændende?",
    multi: true,
    options: [
      { id: "subject-animals", label: "Dyr", emoji: "🐰", group: ANIMALS },
      { id: "subject-gaming", label: "Gaming", emoji: "🎮", group: GAMING },
      { id: "subject-sport", label: "Sport", emoji: "⚽", group: SPORT },
      { id: "subject-climate", label: "Klima", emoji: "🌿", group: CLIMATE },
      { id: "subject-other", label: "Ingen af delene", emoji: "🤔", isNone: true },
    ],
  },
  {
    id: "age",
    title: "Hvilket alderstrin vil du læse på?",
    options: [
      { id: "age-6-8", label: "6-8 år", ageRange: [6, 8] },
      { id: "age-9-10", label: "9-10 år", ageRange: [9, 10] },
      { id: "age-11-12", label: "11-12 år", ageRange: [11, 12] },
      { id: "age-teen", label: "Teenagere", ageRange: [13, 18] },
      { id: "age-any", label: "Alle aldre", isNone: true },
    ],
  },
  {
    id: "level",
    title: "Hvad passer bedst på dig?",
    options: [
      {
        id: "level-advanced",
        label: "Jeg er en kæmpe læsehest",
        emoji: "🏇",
        readingLevel: "advanced",
      },
      {
        id: "level-easy",
        label: "Jeg er mest til lette bøger",
        emoji: "📘",
        readingLevel: "easy",
      },
      { id: "level-any", label: "Ved ikke", emoji: "❓", isNone: true },
    ],
  },
]

export const getQuestion = (id: TBookQuizQuestionId): TBookQuizQuestion => {
  const question = QUESTIONS.find(current => current.id === id)
  if (!question) throw new Error(`Unknown book quiz question: ${id}`)
  return question
}

export const getOptionIds = (id: TBookQuizQuestionId): string[] =>
  getQuestion(id).options.map(option => option.id)
