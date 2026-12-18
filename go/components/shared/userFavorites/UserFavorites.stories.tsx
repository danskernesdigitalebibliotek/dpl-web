import type { Meta, StoryObj } from "@storybook/nextjs"
import React from "react"

import { darkModeDecorator } from "@/.storybook/decorators"
import type { TFavoriteBook } from "@/components/shared/userFavorites/FavoriteShelves"
import UserFavorites, {
  UserFavoritesError,
  UserFavoritesSkeleton,
} from "@/components/shared/userFavorites/UserFavorites"
import { BOOKS_NEEDED } from "@/components/shared/userFavorites/helper"
import { coverFactory } from "@/cypress/factories/fbi/factory-parts/cover"
import { placeholderImageUrl } from "@/cypress/factories/placeholder-image"

// Covers in the formats real books have, so the shelves show how every one of
// them fits the room a book has.
const formats = [
  [500, 720],
  [500, 500],
  [400, 720],
  [500, 800],
  [720, 500],
  [360, 720],
] as const

const coverOf = (index: number) => {
  const [width, height] = formats[index % formats.length]
  return coverFactory.build({
    thumbnail: placeholderImageUrl(120, Math.round((120 * height) / width)),
    large: { url: placeholderImageUrl(width, height), width, height },
    medium: { url: placeholderImageUrl(width, height), width, height },
    small: { url: placeholderImageUrl(width, height), width, height },
    xSmall: { url: placeholderImageUrl(width, height), width, height },
  })
}

const booksOf = (count: number): TFavoriteBook[] =>
  Array.from({ length: count }, (_, index) => ({
    workId: `work-of:870970-basis:${index + 1}`,
    url: `/work/work-of:870970-basis:${index + 1}`,
    label: `Tilgå værket Bog ${index + 1}`,
    cover: coverOf(index),
  }))

// The list holds 35 books; as many of them as the shelves and the crate need are fetched.
const fetched = booksOf(BOOKS_NEEDED)

const meta = {
  title: "profile/UserFavorites",
  component: UserFavorites,
  parameters: { layout: "fullscreen" },
  decorators: [
    Story => (
      <div className="grid-go content-container w-full">
        <Story />
      </div>
    ),
  ],
  args: { books: fetched, total: 35, onShowAll: () => {} },
} satisfies Meta<typeof UserFavorites>

export default meta
type Story = StoryObj<typeof meta>

// More books than the shelves hold: the crate stands on the shelf and opens the whole list.
export const WithCrate: Story = {}

export const WithCrateDarkMode: Story = {
  decorators: [darkModeDecorator],
}

// Up to seven books on the tablet, and up to nine on mobile and desktop, have no crate, only the button to the whole list.
export const WithoutCrate: Story = {
  args: { books: booksOf(7), total: 7 },
}

// A last shelf that is full leaves no room for the button: the last two books go into a crate.
export const FullShelf: Story = {
  args: { books: booksOf(5), total: 5 },
}

export const NineBooks: Story = {
  args: { books: booksOf(9), total: 9 },
}

export const OneBook: Story = {
  args: { books: booksOf(1), total: 1 },
}

// Nothing opens the whole list: the shelves show the first books only.
export const WithoutShowAll: Story = {
  args: { onShowAll: undefined },
}

// Some of the list is only on the adult site: the heading counts what GO shows.
export const WithBooksOnAdultSite: Story = {
  args: { unavailable: 7, adultSiteFavoritesUrl: "https://bibliotek.example/user/me/favorites" },
}

export const Empty: Story = {
  args: { books: [], total: 0 },
}

export const Loading: Story = {
  render: () => <UserFavoritesSkeleton />,
}

export const Failed: Story = {
  render: () => <UserFavoritesError />,
}
