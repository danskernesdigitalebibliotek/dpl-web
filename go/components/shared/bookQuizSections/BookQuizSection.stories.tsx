import { ServiceLayerProvider } from "@danskernesdigitalebibliotek/dpl-service-layer"
import type { Meta, StoryObj } from "@storybook/nextjs"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import React from "react"

import { darkModeDecorator } from "@/.storybook/decorators"
import { worksMock } from "@/components/paragraphs/MaterialSlider/MaterialSlider.mockData"
import BookQuizSection from "@/components/shared/bookQuizSections/BookQuizSection"
import { getGroupAnswers } from "@/lib/book-quiz/answers"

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

// One search on the result page. Five works, so "Vis flere bøger" is shown.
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
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Loading: Story = {
  args: { works: [], isLoading: true },
}

export const DefaultDarkMode: Story = {
  decorators: [darkModeDecorator],
}
