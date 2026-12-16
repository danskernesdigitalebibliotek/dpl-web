import type { Favorite } from "@danskernesdigitalebibliotek/dpl-service-layer"
import type { Meta, StoryObj } from "@storybook/nextjs"

import { darkModeDecorator } from "@/.storybook/decorators"
import FavoritesModal from "@/components/shared/favoritesModal/FavoritesModal"
import { withServiceLayer } from "@/components/shared/physicalLoanSlider/physicalLoanStoryFixtures"
import { coverFactory } from "@/cypress/factories/fbi/factory-parts/cover"
import { placeholderImageUrl } from "@/cypress/factories/placeholder-image"

// Covers in the formats real books have.
const formats = [
  [500, 720],
  [500, 500],
  [400, 720],
  [500, 800],
] as const

const coverOf = (index: number) => {
  const [width, height] = formats[index % formats.length]
  const image = { url: placeholderImageUrl(width, height), width, height }
  return coverFactory.build({
    thumbnail: placeholderImageUrl(120, Math.round((120 * height) / width)),
    large: image,
    medium: image,
    small: image,
    xSmall: image,
  })
}

const authors = [["Peter Gotthardt"], ["Ole Lund Kirkegaard", "Flemming Quist Møller"], []]

const favorites: Favorite[] = Array.from({ length: 8 }, (_, index) => ({
  workId: `work-of:870970-basis:${index + 1}`,
  title: `Bog nummer ${index + 1}`,
  authors: authors[index % authors.length],
  cover: coverOf(index),
}))

// The whole list, where a work can be taken off it. A removal waits ten seconds
// before it is carried out; the story has no list behind it, so the carrying out
// ends in the error toast.
const meta = {
  title: "modals/FavoritesModal",
  component: FavoritesModal,
  parameters: { layout: "fullscreen" },
  decorators: [withServiceLayer()],
  args: { open: true, onClose: () => {}, favorites },
} satisfies Meta<typeof FavoritesModal>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const DarkMode: Story = {
  decorators: [withServiceLayer(), darkModeDecorator],
}
