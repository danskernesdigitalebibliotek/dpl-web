import type { Meta, StoryObj } from "@storybook/nextjs"
import { fn } from "storybook/test"

import { darkModeDecorator } from "@/.storybook/decorators"
import SlideSelect, { TSlideSelectOption } from "@/components/shared/slideSelect/SlideSelect"

const defaultArgs = {
  options: [
    { code: "BOOKS", display: "Book" },
    { code: "EBOOKS", display: "E-book" },
    { code: "AUDIO_BOOKS", display: "Audiobook" },
  ] as TSlideSelectOption[],
  selected: "BOOKS",
  onOptionSelect: fn(),
}

const meta = {
  title: "components/SlideSelect",
  component: SlideSelect,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    options: {
      control: { type: "object" },
    },
    onOptionSelect: { control: { type: "text", disable: true } },
  },
} satisfies Meta<typeof SlideSelect>

export default meta
type TStory = StoryObj<typeof meta>

export const Default: TStory = {
  args: defaultArgs,
  render: args => (
    <div className="flex w-full max-w-[90vw] justify-center p-1">
      <SlideSelect {...args} />
    </div>
  ),
}

export const DarkMode: TStory = {
  args: defaultArgs,
  decorators: [darkModeDecorator],
  render: args => (
    <div className="flex w-full max-w-[90vw] justify-center p-1">
      <SlideSelect {...args} />
    </div>
  ),
}
