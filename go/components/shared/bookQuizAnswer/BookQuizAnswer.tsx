import React from "react"

import { Button } from "@/components/shared/button/Button"
import { cyKeys } from "@/cypress/support/constants"
import type { TBookQuizOption } from "@/lib/book-quiz/questions"
import { cn } from "@/lib/helpers/helper.cn"

type TBookQuizAnswerProps = {
  option: TBookQuizOption
  // Makes it a button. Without it, a pill that only shows the answer.
  onClick?: () => void
  isSelected?: boolean
  className?: string
}

// An answer as in the quiz: a white pill with its emoji. Long labels wrap.
const BookQuizAnswer = ({
  option,
  onClick,
  isSelected = false,
  className,
}: TBookQuizAnswerProps) => {
  const classes = cn(
    "text-typo-button-sm h-auto min-h-[44px] gap-3 px-8 py-2 text-center whitespace-normal",
    !isSelected && "bg-background",
    className
  )
  const content = (
    <>
      {option.emoji && (
        <span aria-hidden="true" className="text-[24px] leading-none sm:text-[28px]">
          {option.emoji}
        </span>
      )}
      {option.label}
    </>
  )

  return onClick ? (
    <Button
      theme={isSelected ? "primary" : "secondary"}
      aria-pressed={isSelected}
      className={classes}
      data-cy={cyKeys["book-quiz-option"]}
      onClick={onClick}>
      {content}
    </Button>
  ) : (
    <span
      className={cn(
        `border-foreground text-foreground shadow-button inline-flex items-center justify-center
          rounded-full border`,
        classes
      )}>
      {content}
    </span>
  )
}

export default BookQuizAnswer
