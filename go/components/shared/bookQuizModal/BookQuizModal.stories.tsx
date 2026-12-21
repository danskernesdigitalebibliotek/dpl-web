import type { Meta, StoryObj } from "@storybook/nextjs"
import { fn, screen, userEvent } from "@storybook/test"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import React from "react"

import { darkModeDecorator } from "@/.storybook/decorators"
import BookQuizModal from "@/components/shared/bookQuizModal/BookQuizModal"
import { type TBookQuizAnswers, getSelectedOptions } from "@/lib/book-quiz/answers"
import { QUESTIONS } from "@/lib/book-quiz/questions"

const withQueryClient = (Story: React.ComponentType): React.ReactElement => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <Story />
  </QueryClientProvider>
)

// Starts the quiz and answers its questions up to the last one in `given`.
const answerQuiz = (given: TBookQuizAnswers) => async () => {
  const click = async (name: string) => userEvent.click(await screen.findByRole("button", { name }))

  await click("Start quizzen")
  const questions = QUESTIONS.filter(({ id }) => id in given)
  for (const [index, { id }] of questions.entries()) {
    if (index > 0) await click("Næste")
    for (const option of getSelectedOptions(given, id)) await click(option.label)
  }
}

const meta = {
  title: "modals/BookQuizModal",
  component: BookQuizModal,
  parameters: { layout: "fullscreen" },
  decorators: [withQueryClient],
  args: { open: true, onClose: fn() },
} satisfies Meta<typeof BookQuizModal>

export default meta
type Story = StoryObj<typeof meta>

export const Intro: Story = {}

// Two choices in one question, which also widen its circle in the progress bar.
export const Question: Story = {
  play: answerQuiz({
    genre: ["genre-fantasy"],
    mood: ["mood-funny"],
    subjects: ["subject-animals", "subject-sport"],
  }),
}

export const QuestionDarkMode: Story = {
  ...Question,
  decorators: [darkModeDecorator],
}
