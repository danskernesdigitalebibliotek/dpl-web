"use client"

import React from "react"

import BookQuizWatermark from "@/components/shared/bookQuizModal/BookQuizWatermark"
import { QUIZ_COLOR_CLASSES } from "@/components/shared/bookQuizModal/colors"
import { Button } from "@/components/shared/button/Button"
import { cyKeys } from "@/cypress/support/constants"
import { cn } from "@/lib/helpers/helper.cn"
import { openModal } from "@/store/modal.store"

// The way into the book quiz from the header: a button beside the search field
// and as high as it, in the colour the quiz opens in and with its shape in the
// end. It is the common button, with its border, shadow and press, shaped as a
// tile with the corners of the search field. Below lg the search field is
// lower, and the button is kept narrow to leave room for it.
const BookQuizButton = () => (
  <Button
    className={cn(
      QUIZ_COLOR_CLASSES.green,
      `rounded-base dark:bg-background-overlay-solid lg:text-typo-heading-5 relative isolate
      h-[50px] w-[104px] shrink-0 justify-start overflow-hidden bg-(--quiz-bg) px-2.5 text-left
      leading-[1.25] lg:h-20 lg:w-[216px] lg:px-4`
    )}
    data-cy={cyKeys["open-book-quiz-button"]}
    onClick={() => openModal("BookQuizModal", {})}>
    {/* Fills the end of the button. From lg it is clear of the text. Below
        lg the button is no wider than its text needs, which leaves more room
        for the search field, so the shape goes in under the end of the
        text. */}
    <BookQuizWatermark
      className="-right-[16%] -bottom-[50%] w-[60%] lg:-right-[15%] lg:-bottom-[46%] lg:w-[56%]"
    />
    <span>
      Find din <br />
      næste bog
    </span>
  </Button>
)

export default BookQuizButton
