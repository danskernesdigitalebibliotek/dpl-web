"use client"

import React from "react"

import BookQuizWatermark from "@/components/shared/bookQuizModal/BookQuizWatermark"
import { QUIZ_ENTRY_COLOR_CLASSES } from "@/components/shared/bookQuizModal/colors"
import { cn } from "@/lib/helpers/helper.cn"
import { openModal } from "@/store/modal.store"

// The way into the book quiz from the header: a green tile beside the search
// field and as high as it, with the shape of the quiz. Below lg the search
// field is lower, and there is only room for the first of the two texts. The
// text is black in dark mode too, as the tile keeps its colour.
const BookQuizButton = () => (
  <button
    type="button"
    className={cn(
      QUIZ_ENTRY_COLOR_CLASSES,
      `focus-visible rounded-base relative isolate flex h-[50px] w-[120px] shrink-0 cursor-pointer
      flex-col justify-center overflow-hidden bg-(--quiz-bg) px-2.5 text-left text-black lg:h-20
      lg:w-40 lg:justify-between lg:p-3`
    )}
    onClick={() => openModal("BookQuizModal", {})}>
    <BookQuizWatermark className="top-[16%] right-[4%] w-[28%] lg:top-[8%] lg:right-[6%] lg:w-[38%]" />
    <span className="text-typo-subtitle-sm lg:text-typo-caption">
      Find din <br />
      næste bog
    </span>
    <span className="text-typo-button-lg hidden underline underline-offset-2 lg:block">
      Klik her
    </span>
  </button>
)

export default BookQuizButton
