import type { Meta, StoryObj } from "@storybook/nextjs"
import { fn } from "@storybook/test"
import React from "react"

import { darkModeDecorator } from "@/.storybook/decorators"
import { ShowcaseItem } from "@/.storybook/showcase"
import BookQuizAnswer from "@/components/shared/bookQuizAnswer/BookQuizAnswer"
import { getQuestion } from "@/lib/book-quiz/questions"

const [mission, unicorn] = getQuestion("genre").options
const [youngest] = getQuestion("age").options

// An answer as in the quiz: a button there, a pill in the result page's titles
// and in the loader.
const meta = {
  title: "book quiz/BookQuizAnswer",
  component: BookQuizAnswer,
  parameters: { layout: "centered" },
  args: { option: unicorn, onClick: fn() },
} satisfies Meta<typeof BookQuizAnswer>

export default meta
type TStory = StoryObj<typeof meta>

export const Default: TStory = {}

const AllStates = (args: React.ComponentProps<typeof BookQuizAnswer>) => (
  <div className="flex flex-wrap items-start gap-10 p-10">
    <ShowcaseItem title="button" description="An answer in the quiz">
      <BookQuizAnswer {...args} />
    </ShowcaseItem>
    <ShowcaseItem title="selected">
      <BookQuizAnswer {...args} isSelected />
    </ShowcaseItem>
    <ShowcaseItem title="pill" description="Without onClick, e.g. in a section title">
      <BookQuizAnswer option={args.option} />
    </ShowcaseItem>
    <ShowcaseItem title="without emoji">
      <BookQuizAnswer {...args} option={youngest} />
    </ShowcaseItem>
    <ShowcaseItem title="long label" description="Wraps" boxClassName="w-60">
      <BookQuizAnswer {...args} option={mission} />
    </ShowcaseItem>
  </div>
)

export const States: TStory = {
  render: args => <AllStates {...args} />,
}

export const StatesDarkMode: TStory = {
  decorators: [darkModeDecorator],
  render: args => <AllStates {...args} />,
}
