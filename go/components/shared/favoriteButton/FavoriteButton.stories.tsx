import type { Meta, StoryObj } from "@storybook/nextjs"
import React from "react"

import { darkModeDecorator } from "@/.storybook/decorators"
import FavoriteButton from "@/components/shared/favoriteButton/FavoriteButton"

const meta = {
  title: "components/FavoriteButton",
  component: FavoriteButton,
  parameters: { layout: "centered" },
  args: {
    title: "Pippi Langstrømpe",
  },
} satisfies Meta<typeof FavoriteButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

// The work is on the list: the heart is filled. This shows the look only;
// FavoriteButtonContainer decides whether a work is on the list.
export const IsFavorite: Story = {
  args: { isFavorite: true },
}

// A size class replaces the default; the icon follows the button.
export const Small: Story = {
  args: { className: "size-8" },
}

// The button sits on a card, which is lighter than the page in light mode.
const OnCard = (args: React.ComponentProps<typeof FavoriteButton>) => (
  <div className="rounded-base bg-background-overlay p-10">
    <FavoriteButton {...args} />
  </div>
)

export const OnACard: Story = {
  render: args => <OnCard {...args} />,
}

export const OnACardDarkMode: Story = {
  decorators: [darkModeDecorator],
  render: args => <OnCard {...args} />,
}
