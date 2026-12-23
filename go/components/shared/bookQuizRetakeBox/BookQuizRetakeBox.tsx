"use client"

import React from "react"

import BookQuizWatermark from "@/components/shared/bookQuizModal/BookQuizWatermark"
import { QUIZ_SURFACE_CLASSES } from "@/components/shared/bookQuizModal/colors"
import { Button } from "@/components/shared/button/Button"
import { cyKeys } from "@/cypress/support/constants"
import { cn } from "@/lib/helpers/helper.cn"
import { openModal } from "@/store/modal.store"

type TBookQuizRetakeBoxProps = {
  colorClasses: string
}

const BookQuizRetakeBox = ({ colorClasses }: TBookQuizRetakeBoxProps) => (
  <div
    className={cn(
      colorClasses,
      QUIZ_SURFACE_CLASSES,
      `relative isolate flex flex-col items-center gap-6 overflow-hidden rounded-xl px-6 py-8
      text-center lg:flex-row lg:justify-between lg:px-10 lg:py-10 lg:text-left`
    )}>
    <BookQuizWatermark
      className="-right-[20%] -bottom-[90%] w-[70%] lg:-right-[4%] lg:-bottom-[150%] lg:w-[34%]"
    />
    <div>
      <h2 className="text-typo-heading-3">Fandt du ikke noget, der passer til dig?</h2>
      <p className="text-typo-body-lg mt-2">Tag quizzen igen og få nye forslag.</p>
    </div>
    <Button
      theme="secondary"
      size="lg"
      className="bg-background shrink-0"
      data-cy={cyKeys["open-book-quiz-button"]}
      onClick={() => openModal("BookQuizModal", {})}>
      Tag quizzen igen
    </Button>
  </div>
)

export default BookQuizRetakeBox
