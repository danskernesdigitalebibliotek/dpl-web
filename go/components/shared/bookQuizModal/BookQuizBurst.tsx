"use client"

import { motion, useReducedMotion } from "framer-motion"
import Image from "next/image"
import React, { useEffect, useState } from "react"

import { cn } from "@/lib/helpers/helper.cn"

// The light in the book, in % of the photo.
const ORIGIN = { left: 53, top: 76 }
// Offsets from ORIGIN in % of the photo, so the burst scales with it.
const POSITIONS = [
  { x: -51, y: -59 },
  { x: 47, y: -66 },
  { x: -16, y: -90 },
  { x: 23, y: -98 },
  { x: -63, y: -16 },
  { x: 63, y: -23 },
  { x: -74, y: -47 },
  { x: 74, y: -51 },
  { x: -39, y: -102 },
  { x: 0, y: -113 },
]

type TBookQuizBurstProps = {
  // Up to one per position.
  emojis: string[]
  imageClassName?: string
}

// The girl from the quiz with emojis bursting out of her book.
const BookQuizBurst = ({ emojis, imageClassName = "w-48 lg:w-64" }: TBookQuizBurstProps) => {
  const isReducedMotion = useReducedMotion()
  // Rendered at the origin, then burst after mount.
  const [hasBurst, setHasBurst] = useState(false)
  useEffect(() => setHasBurst(true), [])

  return (
    <div className="relative">
      <Image
        src="/images/book-quiz-girl.png"
        alt=""
        width={512}
        height={512}
        priority
        className={cn("h-auto", imageClassName)}
      />
      {emojis.slice(0, POSITIONS.length).map((emoji, index) => {
        const { x, y } = POSITIONS[index]
        return (
          <motion.span
            key={index}
            aria-hidden="true"
            // Otherwise they first show where they sit in the layout.
            initial={false}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-[28px]
              leading-none lg:text-[36px]"
            animate={
              hasBurst
                ? {
                    left: `${ORIGIN.left + x}%`,
                    top: `${ORIGIN.top + y}%`,
                    scale: 1,
                    opacity: 1,
                  }
                : { left: `${ORIGIN.left}%`, top: `${ORIGIN.top}%`, scale: 0, opacity: 0 }
            }
            transition={
              isReducedMotion
                ? { duration: 0 }
                : { delay: 0.3 + index * 0.1, duration: 0.7, ease: "backOut" }
            }>
            {/* Floats on its own element, as the burst moves this one. Delayed, so
                the emojis are out of step. */}
            <span
              className="animate-float inline-block motion-reduce:animate-none"
              style={{ animationDelay: `${(index % 5) * 0.4}s` }}>
              {emoji}
            </span>
          </motion.span>
        )
      })}
    </div>
  )
}

export default BookQuizBurst
