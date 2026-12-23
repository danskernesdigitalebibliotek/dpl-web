import type { Meta, StoryObj } from "@storybook/nextjs"
import { fn, screen, userEvent } from "@storybook/test"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import React from "react"

import { darkModeDecorator } from "@/.storybook/decorators"
import BookQuizModal from "@/components/shared/bookQuizModal/BookQuizModal"
import { type TBookQuizAnswers, getSelectedOptions } from "@/lib/book-quiz/answers"
import { QUESTIONS } from "@/lib/book-quiz/questions"
import { getBookQuizSearches, getSearchQueryOptions } from "@/lib/book-quiz/searches"

const answers: TBookQuizAnswers = {
  genre: ["genre-fantasy"],
  mood: ["mood-funny"],
  subjects: ["subject-animals", "subject-sport"],
  age: ["age-9-10"],
  level: ["level-any"],
}

const withQueryClient =
  (seed?: (client: QueryClient) => void) =>
  (Story: React.ComponentType): React.ReactElement => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    seed?.(client)
    return (
      <QueryClientProvider client={client}>
        <Story />
      </QueryClientProvider>
    )
  }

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
  decorators: [withQueryClient()],
  args: { open: true, onClose: fn() },
} satisfies Meta<typeof BookQuizModal>

export default meta
type TStory = StoryObj<typeof meta>

export const Intro: TStory = {}

export const IntroDarkMode: TStory = {
  decorators: [darkModeDecorator],
}

export const Question: TStory = {
  play: answerQuiz({}),
}

// Two choices in one question, which also widen its circle in the progress bar.
export const SeveralChoices: TStory = {
  play: answerQuiz({ genre: answers.genre, mood: answers.mood, subjects: answers.subjects }),
}

export const SeveralChoicesDarkMode: TStory = {
  ...SeveralChoices,
  decorators: [darkModeDecorator],
}

// Back at the first question from the progress bar. The questions up to the
// first open one can still be jumped to.
export const WentBack: TStory = {
  play: async () => {
    await answerQuiz({ genre: answers.genre, mood: answers.mood, subjects: answers.subjects })()
    await userEvent.click(await screen.findByRole("button", { name: "Gå til spørgsmål 1" }))
  },
}

// Once the last question is answered, its button pulses.
export const LastQuestion: TStory = {
  play: answerQuiz(answers),
}

// Every search for the answers is cached as empty, so no request reaches FBI.
export const Loading: TStory = {
  decorators: [
    withQueryClient(client =>
      getBookQuizSearches(answers).forEach(({ cql }) =>
        client.setQueryData(getSearchQueryOptions(cql).queryKey, { complexSearch: { works: [] } })
      )
    ),
  ],
  // Its screenshot shows one text or the next, as the text changes on a timer.
  tags: ["skip-ui-tests"],
  play: async () => {
    await answerQuiz(answers)()
    await userEvent.click(await screen.findByRole("button", { name: "Find mine bøger" }))
  },
}
