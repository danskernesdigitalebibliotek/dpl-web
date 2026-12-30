import type { Meta, StoryObj } from "@storybook/nextjs"

import { darkModeDecorator } from "@/.storybook/decorators"
import { QUIZ_COLOR_CLASSES } from "@/components/shared/bookQuizModal/colors"
import BookQuizRetakeBox from "@/components/shared/bookQuizRetakeBox/BookQuizRetakeBox"

// The bottom of the result page.
const meta = {
  title: "book quiz/BookQuizRetakeBox",
  component: BookQuizRetakeBox,
  parameters: { layout: "padded" },
  args: { colorClasses: QUIZ_COLOR_CLASSES.green },
} satisfies Meta<typeof BookQuizRetakeBox>

export default meta
type TStory = StoryObj<typeof meta>

export const Default: TStory = {}

export const DefaultDarkMode: TStory = {
  decorators: [darkModeDecorator],
}
