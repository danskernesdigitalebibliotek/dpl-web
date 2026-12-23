import type { Meta, StoryObj } from "@storybook/nextjs"

import { darkModeDecorator } from "@/.storybook/decorators"
import BookQuizHero from "@/components/shared/bookQuizHero/BookQuizHero"
import {
  QUIZ_COLOR_CLASSES,
  QUIZ_EMPTY_COLOR_CLASSES,
} from "@/components/shared/bookQuizModal/colors"
import { getBookQuizColor, getGroupAnswers } from "@/lib/book-quiz/answers"

const answers = getGroupAnswers({
  genre: ["genre-fantasy"],
  mood: ["mood-funny"],
  subjects: ["subject-sport"],
})

// The top of the result page.
const meta = {
  title: "book quiz/BookQuizHero",
  component: BookQuizHero,
  parameters: { layout: "padded" },
  args: { answers, colorClasses: QUIZ_COLOR_CLASSES[getBookQuizColor(answers)] },
} satisfies Meta<typeof BookQuizHero>

export default meta
type TStory = StoryObj<typeof meta>

export const Default: TStory = {}

// Every question skipped or answered with "no answer".
export const WithoutAnswers: TStory = {
  args: { answers: [], colorClasses: QUIZ_EMPTY_COLOR_CLASSES },
}

export const DefaultDarkMode: TStory = {
  decorators: [darkModeDecorator],
}
