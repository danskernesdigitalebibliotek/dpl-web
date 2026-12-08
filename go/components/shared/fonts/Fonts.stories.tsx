import type { Meta, StoryObj } from "@storybook/nextjs"

import { darkModeDecorator } from "@/.storybook/decorators"

import Fonts from "./Fonts"

// More on how to set up stories at: https://storybook.js.org/docs/writing-stories#default-export
const meta = {
  title: "design tokens/Fonts",
  component: Fonts,
  parameters: {
    layout: "centered",
  },
} satisfies Meta<typeof Fonts>

export default meta
type TStory = StoryObj<typeof meta>

// More on writing stories with args: https://storybook.js.org/docs/writing-stories/args
export const Default: TStory = {}

export const FontsDarkMode: TStory = {
  decorators: [darkModeDecorator],
}

export const FontsOnOverlay: TStory = {
  render: () => (
    <div className="bg-background-overlay">
      <Fonts />
    </div>
  ),
}

export const FontsOnOverlayDarkMode: TStory = {
  decorators: [darkModeDecorator],
  render: () => (
    <div className="bg-background-overlay">
      <Fonts />
    </div>
  ),
}
