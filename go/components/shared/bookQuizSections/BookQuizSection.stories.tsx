import { ServiceLayerProvider } from "@danskernesdigitalebibliotek/dpl-service-layer"
import type { Meta, StoryObj } from "@storybook/nextjs"
import { screen, userEvent } from "@storybook/test"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import React from "react"

import { darkModeDecorator } from "@/.storybook/decorators"
import { worksMock } from "@/components/paragraphs/MaterialSlider/MaterialSlider.mockData"
import BookQuizSection from "@/components/shared/bookQuizSections/BookQuizSection"
import { getGroupAnswers } from "@/lib/book-quiz/answers"
import { getBookQuizSearches } from "@/lib/book-quiz/searches"

// The work cards inside read cost-free through the service layer.
const withServiceLayer = (Story: React.ComponentType): React.ReactElement => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <ServiceLayerProvider
      config={{
        getBaseUrl: () => "https://biblio.example",
        getAuthHeader: () => "Bearer story-token",
      }}>
      <Story />
    </ServiceLayerProvider>
  </QueryClientProvider>
)

// One search on the result page. Five works, so "Vis flere bøger" has a second
// row to show.
const meta = {
  title: "book quiz/BookQuizSection",
  component: BookQuizSection,
  parameters: { layout: "padded" },
  decorators: [withServiceLayer],
  args: {
    options: getGroupAnswers({ genre: ["genre-fantasy"], mood: ["mood-funny"] }),
    works: worksMock,
    isLoading: false,
  },
} satisfies Meta<typeof BookQuizSection>

export default meta
type TStory = StoryObj<typeof meta>

export const Default: TStory = {}

// The next row, after "Vis flere bøger".
export const ShowMore: TStory = {
  play: async () => {
    await userEvent.click(await screen.findByRole("button", { name: "Vis flere bøger" }))
    await screen.findByText("Harry Potter og Dødsregalierne")
  },
}

export const Loading: TStory = {
  args: { works: [], isLoading: true },
}

// A wide search for when no answer can be searched on.
export const Fallback: TStory = {
  args: { options: getBookQuizSearches({})[0].options, isFallback: true },
}

// Every answer in one search, so the title wraps on small screens.
export const ManyAnswers: TStory = {
  args: {
    options: getGroupAnswers({
      genre: ["genre-fantasy"],
      mood: ["mood-funny"],
      subjects: ["subject-animals", "subject-gaming", "subject-sport"],
    }),
  },
}

export const DefaultDarkMode: TStory = {
  decorators: [darkModeDecorator],
}
