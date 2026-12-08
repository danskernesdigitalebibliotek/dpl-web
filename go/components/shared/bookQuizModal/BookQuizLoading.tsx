"use client"

import { motion, useReducedMotion } from "framer-motion"
import React, { useEffect, useState } from "react"

import { buttonVariants } from "@/components/shared/button/Button"
import type { TBookQuizColor } from "@/lib/book-quiz/groups"
import type { TBookQuizOption } from "@/lib/book-quiz/questions"
import { cn } from "@/lib/helpers/helper.cn"

const MESSAGES = ["Blander dine svar …", "Leder på hylderne …", "Finder dine bøger …"]
const MESSAGE_INTERVAL = 1500

// Seconds per flight, and between two take-offs.
const FLIGHT_DURATION = 2.6
const FLIGHT_STAGGER = 0.45
// In % of the stage. The lists differ in length, so the flights vary.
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

type TBookQuizContentColor = Exclude<TBookQuizColor, "green">

const CONTENT_COLORS: TBookQuizContentColor[] = ["orange", "blue", "purple", "pink"]

// As text colour, so SVGs and masks both use it as currentColor. Pink's strong
// shade is 300.
const STRONG_SHADE_CLASSES: Record<TBookQuizContentColor, string> = {
  orange: "text-content-orange-200",
  blue: "text-content-blue-200",
  purple: "text-content-purple-200",
  pink: "text-content-pink-300",
}

// Always in the stream, so there is something to see without answers. Masks,
// not Icon, as SVGR drops the viewBox.
const SHAPES = [
  "aspect-[196/198] h-12 mask-[url(/icons/abstract-shape.svg)]",
  "aspect-[173/181] h-12 mask-[url(/icons/abstract-shape-3.svg)]",
  "aspect-[212/196] h-12 mask-[url(/icons/abstract-shape-4.svg)]",
  "aspect-[194/198] h-14 mask-[url(/icons/abstract-shape-6.svg)]",
]

type TBookQuizLoadingProps = {
  // The quiz's colour.
  color: TBookQuizColor
  options: TBookQuizOption[]
}

// The answers and some shapes fly from one big shape into the other. With
// reduced motion only the big shapes and the text show.
const BookQuizLoading = ({ color, options }: TBookQuizLoadingProps) => {
  const isReducedMotion = useReducedMotion()
  // Without the quiz's own colour, so the shapes stand out. The first two are
  // for the big shapes.
  const colors = CONTENT_COLORS.filter(contentColor => contentColor !== color)
  const [sheetColor, ovalColor] = colors
  // Starting with the colours the big shapes do not have.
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

  // Emoji, answer, shape … Every shape flies at least once.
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
  // Keeps the stream evenly spaced when it loops.
  const repeatDelay = Math.max(0, items.length * FLIGHT_STAGGER - FLIGHT_DURATION)

  return (
    // Nudged up, as the empty header above makes it look too low.
    <div
      role="status"
      className="flex -translate-y-6 flex-col items-center gap-6 text-center lg:-translate-y-10">
      {/* Follows the viewport height too, so it fits without scrolling. */}
      <div
        aria-hidden="true"
        className="relative aspect-[8/5] w-[min(100%,760px,max(280px,136dvh_-_480px))]">
        {/* In the coordinates of the design sketch. The wide stroke rounds
            the corners. */}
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
