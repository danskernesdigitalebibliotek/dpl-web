import type { Meta, StoryObj } from "@storybook/nextjs"

import { darkModeDecorator } from "@/.storybook/decorators"

import LoginSheet from "./LoginSheet"

const meta = {
  title: "sheets/LoginSheet",
  component: LoginSheet,
  parameters: {
    layout: "centered",
  },
  args: {
    open: true,
  },
} satisfies Meta<typeof LoginSheet>

export default meta
type TStory = StoryObj<typeof meta>

export const Default: TStory = {
  render: args => {
    return <LoginSheet {...args} />
  },
}

export const DarkMode: TStory = {
  decorators: [darkModeDecorator],
  render: args => <LoginSheet {...args} />,
}
