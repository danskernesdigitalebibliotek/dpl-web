import type { Meta, StoryObj } from "@storybook/nextjs"
import { fn } from "@storybook/test"

import { darkModeDecorator } from "@/.storybook/decorators"
import StepDots from "@/components/shared/bookQuizModal/StepDots"

// The quiz's progress bar. Reached questions show their emojis and can be
// jumped to.
const meta = {
  title: "book quiz/StepDots",
  component: StepDots,
  parameters: { layout: "padded" },
  args: {
    emojis: [["🦄"], ["😂"], ["⚽", "🐰"], [], []],
    current: 3,
    lastReached: 3,
    onSelect: fn(),
  },
} satisfies Meta<typeof StepDots>

export default meta
type TStory = StoryObj<typeof meta>

export const Default: TStory = {}

export const Start: TStory = {
  args: { emojis: [[], [], [], [], []], current: 0, lastReached: 0 },
}

// Back at the first question, the others stay reached.
export const WentBack: TStory = {
  args: { current: 0 },
}

export const DefaultDarkMode: TStory = {
  decorators: [darkModeDecorator],
}
