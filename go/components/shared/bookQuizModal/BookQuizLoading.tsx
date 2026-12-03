"use client"

import { motion, useReducedMotion } from "framer-motion"
import React, { useEffect, useState } from "react"

import { buttonVariants } from "@/components/shared/button/Button"
import type { TBookQuizOption } from "@/lib/book-quiz/questions"
import { cn } from "@/lib/helpers/helper.cn"

import type { TBookQuizContentColor } from "./helper"

// Shown one after the other while the books are found.
const MESSAGES = ["Blander dine svar …", "Leder på hylderne …", "Finder dine bøger …"]
const MESSAGE_INTERVAL = 1500

// Seconds one item takes to fly across, and between two items taking off.
const FLIGHT_DURATION = 2.6
const FLIGHT_STAGGER = 0.45
// Where a flight starts (inside the left shape), peaks and ends (inside the
// right shape), in % of the stage. The lists differ in length, so the
// combinations vary from item to item.
const FLIGHT_STARTS = [
  { left: "26%", top: "39%" },
  { left: "31%", top: "50%" },
  { left: "27%", top: "58%" },
  { left: "32%", top: "39%" },
  { left: "24%", top: "48%" },
  { left: "29%", top: "44%" },
  { left: "32%", top: "53%" },
]
const FLIGHT_PEAKS = [
  { left: "50%", top: "12%" },
  { left: "53%", top: "80%" },
  { left: "49%", top: "32%" },
  { left: "52%", top: "90%" },
  { left: "51%", top: "20%" },
  { left: "54%", top: "62%" },
]
const FLIGHT_ENDS = [
  { left: "78%", top: "50%" },
  { left: "80%", top: "44%" },
  { left: "76%", top: "58%" },
  { left: "79%", top: "48%" },
  { left: "77%", top: "55%" },
]

// The loader only uses content colours, in their strong shade. As text colour,
// so both the SVGs and the masks can take it as currentColor. Pink's shades are
// numbered differently: 300 is the strong one, see QUIZ_COLOR_CLASSES.
const STRONG_SHADE_CLASSES: Record<TBookQuizContentColor, string> = {
  orange: "text-content-orange-200",
  blue: "text-content-blue-200",
  purple: "text-content-purple-200",
  pink: "text-content-pink-300",
}

// The abstract shapes that fly along with the answers: the size and the mask
// of each. They are always part of the stream, so there is something to look
// at when no answers are chosen. The SVG is used as a mask, so its colour comes
// from the background, and the aspect ratio is that of the SVG. Not Icon: SVGR
// drops the viewBox, so Icon can't scale it. Literal classes, so Tailwind finds
// them.
const SHAPES = [
  "aspect-[196/198] h-12 mask-[url(/icons/abstract-shape.svg)]",
  "aspect-[173/181] h-12 mask-[url(/icons/abstract-shape-3.svg)]",
  "aspect-[212/196] h-12 mask-[url(/icons/abstract-shape-4.svg)]",
  "aspect-[194/198] h-14 mask-[url(/icons/abstract-shape-6.svg)]",
]

type TBookQuizLoadingProps = {
  // The colours of the shapes, see getLoadingColors. The first two are for the
  // two big shapes.
  colors: TBookQuizContentColor[]
  // The chosen answers, which fly from one shape into the other.
  options: TBookQuizOption[]
}

// An abstract loader: the answers, their emojis and a few abstract shapes fly
// in arcs out of the left shape and into the right one, in an endless
// stream. Without answers the shapes fly alone. With reduced motion only the
// two big shapes and the text are shown.
const BookQuizLoading = ({ colors, options }: TBookQuizLoadingProps) => {
  const isReducedMotion = useReducedMotion()
  const [sheetColor, ovalColor] = colors
  // The small shapes start with the colours the big shapes do not have.
  const shapes = SHAPES.map((shape, index) => (
    <span
      key={shape}
      className={cn(
        "block bg-current mask-contain mask-no-repeat",
        shape,
        STRONG_SHADE_CLASSES[colors[(index + 2) % colors.length]]
      )}
    />
  ))
  const [messageIndex, setMessageIndex] = useState(0)
  useEffect(() => {
    const timer = setInterval(
      () => setMessageIndex(index => Math.min(index + 1, MESSAGES.length - 1)),
      MESSAGE_INTERVAL
    )
    return () => clearInterval(timer)
  }, [])

  // Emoji, answer, shape, emoji, answer, shape … Every shape takes part at
  // least once, so with few or no answers the rest of them follow at the end.
  const rounds = Math.max(options.length, shapes.length)
  const items = Array.from({ length: rounds }, (_, index) => {
    const option = options.at(index)
    return [
      ...(option?.emoji
        ? [
            <span key={`emoji-${option.id}`} className="text-[44px] leading-none">
              {option.emoji}
            </span>,
          ]
        : []),
      ...(option
        ? [
            // Looks like the answer button in the quiz, in the same size.
            <span
              key={`label-${option.id}`}
              className={cn(buttonVariants({ variant: "option" }), "whitespace-nowrap")}>
              {option.emoji && <span className="text-[28px] leading-none">{option.emoji}</span>}
              {option.label}
            </span>,
          ]
        : []),
      shapes[index % shapes.length],
    ]
  }).flat()
  // Fills the pause, so the stream is evenly spaced when it loops.
  const repeatDelay = Math.max(0, items.length * FLIGHT_STAGGER - FLIGHT_DURATION)

  return (
    // Nudged up: the modal's header above is empty, so centred content looks
    // too low.
    <div
      role="status"
      className="flex -translate-y-6 flex-col items-center gap-6 text-center lg:-translate-y-10">
      {/* The width also follows the viewport height, so the stage and the text
          below fit in the modal without scrolling: the modal is 85dvh, and
          header, padding and text take about 300px of that. */}
      <div
        aria-hidden="true"
        className="relative aspect-[8/5] w-[min(100%,760px,max(280px,136dvh_-_480px))]">
        {/* The two shapes, drawn in the coordinates of the design sketch: a
            slanted sheet with round corners (the wide stroke rounds them) and
            a tilted oval. */}
        <motion.div
          className={cn("absolute inset-0", STRONG_SHADE_CLASSES[sheetColor])}
          style={{ originX: 0.28, originY: 0.48 }}
          animate={isReducedMotion ? undefined : { rotate: [0, 3, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}>
          <svg viewBox="0 0 1172 736" className="h-full w-full">
            <path
              d="M172 138 425 128 495 468 265 585Z"
              className="fill-current stroke-current"
              strokeWidth="44"
              strokeLinejoin="round"
            />
          </svg>
        </motion.div>
        <motion.div
          className={cn("absolute inset-0", STRONG_SHADE_CLASSES[ovalColor])}
          style={{ originX: 0.78, originY: 0.52 }}
          animate={isReducedMotion ? undefined : { scale: [1, 1.06, 1] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}>
          <svg viewBox="0 0 1172 736" className="h-full w-full">
            <ellipse
              cx="916"
              cy="380"
              rx="118"
              ry="222"
              transform="rotate(30 916 380)"
              className="fill-current"
            />
          </svg>
        </motion.div>
        {!isReducedMotion &&
          items.map((item, index) => {
            const start = FLIGHT_STARTS[index % FLIGHT_STARTS.length]
            const peak = FLIGHT_PEAKS[index % FLIGHT_PEAKS.length]
            const end = FLIGHT_ENDS[index % FLIGHT_ENDS.length]
            const flight = {
              duration: FLIGHT_DURATION,
              delay: index * FLIGHT_STAGGER,
              repeat: Infinity,
              repeatDelay,
              ease: "easeInOut" as const,
            }
            return (
              <motion.div
                key={index}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                initial={{ ...start, scale: 0 }}
                animate={{
                  left: [start.left, peak.left, end.left],
                  top: [start.top, peak.top, end.top],
                  // Grows out of the left shape, is full size over the middle
                  // and shrinks into the right shape.
                  scale: [0, 1, 1, 0],
                  rotate: [-30, 0, index % 2 ? 40 : -40],
                }}
                transition={{ ...flight, scale: { ...flight, times: [0, 0.35, 0.65, 1] } }}>
                {item}
              </motion.div>
            )
          })}
      </div>
      <p className="sr-only">Vi finder dine bøger</p>
      <p aria-hidden="true" className="text-typo-heading-3">
        {MESSAGES[messageIndex]}
      </p>
    </div>
  )
}

export default BookQuizLoading
