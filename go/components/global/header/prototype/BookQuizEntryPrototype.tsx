"use client"

// PROTOTYPE — throwaway, not for merge. Nine variants of the way into the book
// quiz beside the search field, switchable via `?variant=` on every page, see
// PrototypeSwitcher. The question: how can the button relate to the look of the
// quiz without too much going on? Delete this folder when one is chosen, and
// build the winner properly in Header.
import Image from "next/image"
import { useSearchParams } from "next/navigation"
import React from "react"

import BookQuizWatermark from "@/components/shared/bookQuizModal/BookQuizWatermark"
import OpenBookQuizButton from "@/components/shared/bookQuizModal/OpenBookQuizButton"
import { QUIZ_COLOR_CLASSES } from "@/components/shared/bookQuizModal/colors"
import { Button } from "@/components/shared/button/Button"
import PrototypeSwitcher, {
  type TPrototypeVariant,
} from "@/components/shared/prototypeSwitcher/PrototypeSwitcher"
import { cn } from "@/lib/helpers/helper.cn"
import { openModal } from "@/store/modal.store"

const VARIANTS: TPrototypeVariant[] = [
  { key: "A", name: "Mørk pille (nu)" },
  { key: "B", name: "Grøn pille med quizzens figur" },
  { key: "C", name: "Som et svar i quizzen" },
  { key: "D", name: "Pigen kigger op" },
  { key: "E", name: "Rolig flise" },
  { key: "F", name: "Flise som knap" },
  { key: "G", name: "Flise som knap, Tag quizzen" },
  { key: "H", name: "Flise med emojis" },
  { key: "I", name: "Flise med pigen" },
]

const openQuiz = () => openModal("BookQuizModal", {})

// Shorter below lg, where there is less room beside the search field.
const Label = () => (
  <>
    <span className="lg:hidden">Tag quizzen</span>
    <span className="hidden lg:inline">Find din næste bog</span>
  </>
)

// The sizes of a pill beside the search field.
const PILL = `h-[40px] shrink-0 px-4 text-typo-button-sm lg:h-[48px] lg:px-8
  lg:text-typo-button-lg`

// A: the dark button of the quiz with the sparkles of its last step.
const VariantA = () => (
  <OpenBookQuizButton className={cn(PILL, "gap-2 lg:gap-3")}>
    <Label />
    <span aria-hidden="true" className="text-[20px] leading-none lg:text-[24px]">
      ✨
    </span>
  </OpenBookQuizButton>
)

// B: a small piece of the quiz itself: its light green with its shape rising
// in the end of the pill.
const VariantB = () => (
  <Button
    theme="secondary"
    size="lg"
    className={cn(
      QUIZ_COLOR_CLASSES.green,
      PILL,
      `dark:bg-background-overlay-solid relative isolate overflow-hidden bg-(--quiz-bg) pr-14
      lg:pr-20`
    )}
    onClick={openQuiz}>
    <BookQuizWatermark
      className="-right-[5%] -bottom-[85%] w-[32%] lg:-right-[3%] lg:-bottom-[95%] lg:w-[28%]"
    />
    <Label />
  </Button>
)

// C: looks like one of the answers in the quiz: a white pill with an emoji.
const VariantC = () => (
  <Button
    variant="option"
    className="lg:text-typo-button-lg min-h-[40px] shrink-0 gap-2 px-4 whitespace-nowrap
      lg:min-h-[48px] lg:gap-3 lg:px-6"
    onClick={openQuiz}>
    <span aria-hidden="true" className="text-[24px] leading-none lg:text-[28px]">
      📚
    </span>
    <Label />
  </Button>
)

// D: the girl from the quiz looks up over the dark button, which hides the
// rest of her.
const VariantD = () => (
  <div className="relative shrink-0">
    {/* A window that ends at the middle of the button, so the rest of the photo
        is cut off there. */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute bottom-1/2 left-[14px] h-[46px] w-[92px]
        overflow-hidden lg:left-[26px] lg:h-[62px] lg:w-[128px]">
      <Image
        src="/images/book-quiz-girl.png"
        alt=""
        width={512}
        height={512}
        className="absolute top-[2px] left-0 h-auto w-full max-w-none"
      />
    </div>
    <OpenBookQuizButton className={cn(PILL, "relative")}>
      <Label />
    </OpenBookQuizButton>
  </div>
)

// E: a tile as high as the search field in the colours of the quiz, with only
// the text and the shape.
const VariantE = () => (
  <button
    type="button"
    className={cn(
      QUIZ_COLOR_CLASSES.green,
      `focus-visible rounded-base dark:bg-background-overlay-solid relative isolate flex h-[50px]
      w-[120px] shrink-0 cursor-pointer items-center overflow-hidden bg-(--quiz-bg) px-3 text-left
      lg:h-20 lg:w-[168px] lg:px-4`
    )}
    onClick={openQuiz}>
    <BookQuizWatermark
      className="-right-[16%] -bottom-[70%] w-[50%] lg:-right-[16%] lg:-bottom-[48%] lg:w-[46%]"
    />
    <span className="text-typo-subtitle-sm lg:text-typo-subtitle-md">
      Find din <br />
      næste bog
    </span>
  </button>
)

// F to I: as E, but the whole tile is a button like the other buttons: with
// their border and hard shadow, and pressed down on hover and click. The shape
// fills the end of the tile, and the text is bold.
type TQuizTileProps = {
  children: React.ReactNode
  // Size and position of the shape, which depend on how much room the text takes.
  shapeClassName: string
  // Something on top of the tile, which may reach out over its edge.
  decoration?: React.ReactNode
}

const QuizTile = ({ children, shapeClassName, decoration }: TQuizTileProps) => (
  <button
    type="button"
    className={cn(
      QUIZ_COLOR_CLASSES.green,
      `focus-visible rounded-base border-foreground shadow-button hover:shadow-button-hover
      dark:bg-background-overlay-solid relative isolate flex h-[50px] w-[132px] shrink-0
      cursor-pointer items-center border bg-(--quiz-bg) px-3 text-left transition
      hover:translate-x-[1px] hover:translate-y-[1px] active:translate-x-[4px]
      active:translate-y-[4px] active:shadow-none lg:h-20 lg:w-[216px] lg:px-4`
    )}
    onClick={openQuiz}>
    {/* The shape, cut to the rounded corners inside the border. On a layer of
        its own, as the decoration may reach out over the edge of the tile. */}
    <span className="absolute inset-0 -z-10 overflow-hidden rounded-[11px]">
      <BookQuizWatermark className={shapeClassName} />
    </span>
    {decoration}
    <span
      className="text-typo-button-sm lg:text-typo-heading-5 relative leading-[1.25]
        whitespace-nowrap">
      {children}
    </span>
  </button>
)

const SHAPE_BESIDE_ONE_LINE =
  "-right-[24%] -bottom-[62%] w-[52%] lg:-right-[19%] lg:-bottom-[46%] lg:w-[56%]"

// F: with what the quiz gives.
const VariantF = () => (
  <QuizTile shapeClassName="-right-[19%] -bottom-[62%] w-[52%] lg:-right-[15%] lg:-bottom-[46%] lg:w-[56%]">
    Find din <br />
    næste bog
  </QuizTile>
)

// G: with what the button does, on one line.
const VariantG = () => <QuizTile shapeClassName={SHAPE_BESIDE_ONE_LINE}>Tag quizzen</QuizTile>

// The emojis of H, and where each one sits on the top edge of the tile. The
// middle one is left out below lg.
const TILE_EMOJIS = [
  { emoji: "📚", className: "right-[34px] -top-[11px] -rotate-12 lg:right-[72px] lg:-top-[14px]" },
  { emoji: "✨", className: "hidden rotate-12 lg:right-[40px] lg:-top-[19px] lg:block" },
  { emoji: "🦄", className: "right-[6px] -top-[8px] rotate-12 lg:right-[6px] lg:-top-[11px]" },
]

// H: G with a few of the emojis of the quiz, which burst out over the top edge
// of the tile, as in the quiz.
const VariantH = () => (
  <QuizTile
    shapeClassName={SHAPE_BESIDE_ONE_LINE}
    decoration={TILE_EMOJIS.map(({ emoji, className }) => (
      <span
        key={emoji}
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute text-[20px] leading-none lg:text-[26px]",
          className
        )}>
        {emoji}
      </span>
    ))}>
    Tag quizzen
  </QuizTile>
)

// I: G with the girl from the quiz in the end of the tile. Her head reaches out
// over the top edge, and the bottom edge cuts her off above the light from her
// book. The window she is seen through starts at her shoulder, which hides the
// rays of that light beside her. Below lg the text is on two lines, which
// leaves room for her.
const VariantI = () => (
  <QuizTile
    shapeClassName={SHAPE_BESIDE_ONE_LINE}
    decoration={
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 h-[60px] w-[63px] overflow-hidden
          rounded-br-[11px] lg:h-[96px] lg:w-[83px]">
        <Image
          src="/images/book-quiz-girl.png"
          alt=""
          width={512}
          height={512}
          className="absolute top-0 -left-[30px] h-auto w-[112px] max-w-none lg:-left-[51px]
            lg:w-[184px]"
        />
      </span>
    }>
    Tag <br className="lg:hidden" />
    quizzen
  </QuizTile>
)

const COMPONENTS: Record<string, React.ComponentType> = {
  A: VariantA,
  B: VariantB,
  C: VariantC,
  D: VariantD,
  E: VariantE,
  F: VariantF,
  G: VariantG,
  H: VariantH,
  I: VariantI,
}

const BookQuizEntryPrototype = () => {
  const variant = useSearchParams().get("variant") ?? "A"
  const Variant = COMPONENTS[variant] ?? VariantA

  return (
    <>
      <Variant />
      <PrototypeSwitcher variants={VARIANTS} current={variant} />
    </>
  )
}

export default BookQuizEntryPrototype
