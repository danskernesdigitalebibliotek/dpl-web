import type { Meta, StoryObj } from "@storybook/nextjs"

import { darkModeDecorator } from "@/.storybook/decorators"

import Footer from "./Footer"

const meta = {
  title: "globals/Footer",
  component: Footer,
  parameters: { layout: "centered" },
  args: {},
} satisfies Meta<typeof Footer>

export default meta
type TStory = StoryObj<typeof meta>

// TODO: add VideoBundle to the story when request mocking through fishery is implemented
export const Default: TStory = {
  render: args => <Footer {...args} />,
}

export const DarkMode: TStory = {
  decorators: [darkModeDecorator],
  render: args => <Footer {...args} />,
}
