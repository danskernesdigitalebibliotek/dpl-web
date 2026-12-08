"use client"

import { type QueryClient, useQueryClient } from "@tanstack/react-query"
import { AnimatePresence, MotionConfig, motion } from "framer-motion"
import { useRouter } from "next/navigation"
import React, { useState } from "react"

import { Button } from "@/components/shared/button/Button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/shared/dialog/dialog"
import { useModalFlow } from "@/components/shared/modalFlow/useModalFlow"
import { cyKeys } from "@/cypress/support/constants"
import type { TBookQuizAnswers } from "@/lib/book-quiz/answers"
import type { TBookQuizColor } from "@/lib/book-quiz/groups"
import { QUESTIONS, type TBookQuizQuestionId } from "@/lib/book-quiz/questions"
import { getBookQuizSearches } from "@/lib/book-quiz/searches"
import { serializeBookQuizAnswers } from "@/lib/book-quiz/url"
import goConfig from "@/lib/config/goConfig"
import { cn } from "@/lib/helpers/helper.cn"

import BookQuizIntro from "./BookQuizIntro"
import BookQuizLoading from "./BookQuizLoading"
import BookQuizQuestions from "./BookQuizQuestions"
import BookQuizWatermark from "./BookQuizWatermark"
import StepDots from "./StepDots"
import { QUIZ_COLOR_CLASSES, QUIZ_SURFACE_CLASSES } from "./colors"
import {
  getFurthestStep,
  getLoadingColors,
  getSearchQueryOptions,
  getSelectedIds,
  getShownBookQuizSearches,
  getStepEmojis,
  selectOption,
} from "./helper"

// How long the loader shows at least, in ms.
const MIN_LOADING_TIME = 4500

// Fills the cache before the result page opens. In rounds, as searches with too
// few books let the next ones in. A failed search is fetched again by the page.
const prefetchBookQuizResults = async (queryClient: QueryClient, answers: TBookQuizAnswers) => {
  const searches = getBookQuizSearches(answers)
  const getMissing = () =>
    getShownBookQuizSearches(queryClient, searches).filter(
      ({ cql }) => !queryClient.getQueryState(getSearchQueryOptions(cql).queryKey)
    )

  let missing = getMissing()
  while (missing.length > 0) {
    await Promise.all(
      missing.map(({ cql }) => queryClient.prefetchQuery(getSearchQueryOptions(cql)))
    )
    missing = getMissing()
  }
}

// The quiz takes no props. `open`/`onClose` come from the DynamicModal host.
export type BookQuizModalProps = object

// Intro, one view per question, then a loader while the books are fetched.
const BookQuizModal = ({
  open,
  onClose,
}: BookQuizModalProps & { open: boolean; onClose: () => void }) => {
  const router = useRouter()
  const queryClient = useQueryClient()
  const flow = useModalFlow<"intro" | TBookQuizQuestionId | "loading">({ initial: "intro" })
  const [answers, setAnswers] = useState<TBookQuizAnswers>({})
  // Follows the last chosen answer.
  const [color, setColor] = useState<TBookQuizColor>("green")

  const questionIndex = QUESTIONS.findIndex(question => question.id === flow.view)
  const question = QUESTIONS[questionIndex]
  const nextQuestion = QUESTIONS[questionIndex + 1]
  const selectedIds = question ? getSelectedIds(answers, question.id) : []
  const isFinalReady = Boolean(question) && !nextQuestion && selectedIds.length > 0
  const phase = flow.view === "intro" ? "intro" : question ? "questions" : "loading"
  // For the loader, in question order.
  const chosenOptions = QUESTIONS.flatMap(({ id, options }) =>
    options.filter(option => getSelectedIds(answers, id).includes(option.id))
  )

  const goNext = async (nextAnswers: TBookQuizAnswers) => {
    setAnswers(nextAnswers)
    if (nextQuestion) return flow.goTo(nextQuestion.id)

    flow.goTo("loading")
    // Keeps the loader up long enough to be seen, even when the books come fast.
    await Promise.all([
      prefetchBookQuizResults(queryClient, nextAnswers),
      new Promise(resolve => setTimeout(resolve, MIN_LOADING_TIME)),
    ])
    router.push(serializeBookQuizAnswers(`/${goConfig("routes.book-quiz")}`, nextAnswers))
    // Retaking the quiz on the result page only changes the query, which does
    // not close it.
    onClose()
  }

  // Through each question in between, so back still goes one at a time.
  const goToStep = (index: number) => {
    if (index < questionIndex) return flow.backTo(QUESTIONS[index].id)
    QUESTIONS.slice(questionIndex + 1, index + 1).forEach(step => flow.goTo(step.id))
  }

  return (
    <Dialog open={open} onOpenChange={isOpen => !isOpen && onClose()}>
      <DialogContent
        size="wide"
        aria-describedby={undefined}
        className={cn(
          QUIZ_COLOR_CLASSES[color],
          QUIZ_SURFACE_CLASSES,
          // Spacing shrinks with the screen height, so it only scrolls when
          // zoomed in. The variables transition, so both colours change together.
          "grid-rows-[auto_1fr] overflow-y-auto transition-[--quiz-bg,--quiz-shape] duration-500"
        )}
        data-cy={cyKeys["book-quiz-modal"]}>
        {/* Runs off the bottom right corner, clear of the centred content. */}
        <BookQuizWatermark className="-right-[18%] -bottom-[35%] w-[140%] lg:-right-[6%] lg:w-[88%]" />
        {/* White buttons, to stand out on the colour. */}
        <DialogHeader
          className="px-grid-edge pt-grid-edge [&_button]:bg-background pb-3 lg:px-10
            lg:pt-[clamp(16px,4dvh,40px)] lg:pb-[clamp(8px,2.4dvh,24px)]">
          {/* Hidden, as each view has its own heading, but keeps its space and
              names the dialog. */}
          <DialogTitle
            className="invisible min-h-10 px-10"
            onBack={question && flow.canGoBack ? () => flow.back() : undefined}>
            Læsefavoritter
          </DialogTitle>
        </DialogHeader>
        {/* The old phase fades out before the new one fades in. */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={phase}
            className="flex flex-col"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.25, ease: "easeOut" } }}
            exit={{ opacity: 0, transition: { duration: 0.15, ease: "easeIn" } }}>
            <DialogBody
              className="px-grid-edge mx-auto flex w-full max-w-[960px] flex-1 flex-col pt-2
                pb-[clamp(8px,6dvh_-_24px,48px)]">
              {/* The view fills the space, so the buttons sit at the bottom. */}
              <div className="flex flex-1 flex-col justify-center">
                {phase === "intro" ? (
                  <BookQuizIntro
                    questionCount={QUESTIONS.length}
                    onStart={() => flow.goTo(QUESTIONS[0].id)}
                  />
                ) : phase === "questions" ? (
                  <BookQuizQuestions
                    current={questionIndex}
                    answers={answers}
                    onSelect={(selected, optionId) => {
                      const nextAnswers = selectOption(answers, selected, optionId)
                      setAnswers(nextAnswers)
                      // Options without a group, and unselecting, keep the colour.
                      const optionColor = selected.options.find(option => option.id === optionId)
                        ?.group?.color
                      if (
                        optionColor &&
                        getSelectedIds(nextAnswers, selected.id).includes(optionId)
                      ) {
                        setColor(optionColor)
                      }
                    }}
                  />
                ) : (
                  <BookQuizLoading colors={getLoadingColors(color)} options={chosenOptions} />
                )}
              </div>
              {question && (
                <div
                  className="mt-[clamp(12px,5dvh,40px)] flex flex-col items-center
                    gap-[clamp(6px,2dvh,16px)]">
                  {/* The last step pulses once an answer is chosen. */}
                  <MotionConfig reducedMotion="user">
                    <motion.div
                      animate={isFinalReady ? { scale: [1, 1.06, 1] } : { scale: 1 }}
                      transition={
                        isFinalReady
                          ? { duration: 1.2, repeat: Infinity, repeatDelay: 1 }
                          : undefined
                      }>
                      <Button
                        theme="primary"
                        size="lg"
                        className={cn("min-w-[200px]", !nextQuestion && "gap-3")}
                        data-cy={cyKeys["book-quiz-next-button"]}
                        onClick={() => goNext(answers)}
                        disabled={selectedIds.length === 0}>
                        {nextQuestion ? (
                          "Næste"
                        ) : (
                          <>
                            Find mine bøger
                            <span aria-hidden="true" className="text-[24px] leading-none">
                              ✨
                            </span>
                          </>
                        )}
                      </Button>
                    </motion.div>
                  </MotionConfig>
                  <button
                    type="button"
                    className="text-typo-button-sm hover:underline"
                    data-cy={cyKeys["book-quiz-skip-button"]}
                    onClick={() => goNext({ ...answers, [question.id]: null })}>
                    Spring over
                  </button>
                </div>
              )}
            </DialogBody>
            {/* The progress bar along the bottom. */}
            {question && (
              <div
                className="bg-background px-grid-edge flex justify-center rounded-t-lg
                  py-[clamp(8px,2dvh,16px)] lg:rounded-t-xl lg:px-10 lg:py-[clamp(8px,3dvh,24px)]">
                <StepDots
                  emojis={getStepEmojis(answers)}
                  current={questionIndex}
                  furthest={getFurthestStep(answers)}
                  onSelect={goToStep}
                />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  )
}

export default BookQuizModal
