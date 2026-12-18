import { AnimatePresence, motion } from "framer-motion"
import React from "react"

import { cn } from "@/lib/helpers/helper.cn"

// In px.
const CIRCLE_SIZE = 36
const EMOJI_SLOT = 20

type TStepDotsProps = {
  // One list per question, in the order chosen.
  emojis: string[][]
  current: number
  // The last question that can be jumped to.
  lastReached: number
  onSelect: (index: number) => void
}

// A circle per question with the emojis of its answers, widening with several.
// Reached questions can be jumped to. Every step keeps its element, so every
// change animates.
const StepDots = ({ emojis, current, lastReached, onSelect }: TStepDotsProps) => (
  // A wide pill shortens the lines instead of widening the bar.
  <ol
    className="flex w-full items-center justify-center contain-inline-size"
    aria-label={`Spørgsmål ${current + 1} af ${emojis.length}`}>
    {emojis.map((stepEmojis, index) => {
      const isReached = index <= Math.max(current, lastReached)
      const isCurrent = index === current
      const shownEmojis = isReached ? stepEmojis : []

      return (
        <React.Fragment key={index}>
          {index > 0 && (
            // Reaches in under the circles. Its own item, so it can shrink,
            // hidden from screen readers.
            <li
              aria-hidden="true"
              className="bg-border dark:bg-background-overlay-solid -mx-3 h-1 w-12 min-w-8
                overflow-hidden lg:w-16">
              <span
                className={cn(
                  `bg-foreground block h-full origin-left transition-transform duration-300 ease-out
                  motion-reduce:transition-none`,
                  isReached ? "scale-x-100" : "scale-x-0"
                )}
              />
            </li>
          )}
          <li aria-current={isCurrent ? "step" : undefined} className="flex shrink-0">
            <button
              type="button"
              aria-label={`Gå til spørgsmål ${index + 1}`}
              disabled={!isReached || isCurrent}
              className="group focus-visible relative z-10 h-9 rounded-full transition-[width]
                duration-300 ease-out enabled:cursor-pointer motion-reduce:transition-none"
              style={{ width: CIRCLE_SIZE + Math.max(shownEmojis.length - 1, 0) * EMOJI_SLOT }}
              onClick={() => onSelect(index)}>
              <span
                className={cn(
                  `flex h-full w-full items-center justify-center rounded-full border
                  transition-[scale,background-color,border-color] duration-300 ease-out
                  motion-reduce:transition-none`,
                  isReached
                    ? "border-foreground bg-background group-enabled:group-hover:scale-110"
                    : "bg-border dark:bg-background-overlay-solid scale-[0.33] border-transparent",
                  isCurrent && "scale-125 border-2"
                )}>
                {/* Placed from the middle, so the others slide aside. */}
                <AnimatePresence initial={false}>
                  {shownEmojis.map((emoji, emojiIndex) => {
                    const x = (emojiIndex - (shownEmojis.length - 1) / 2) * EMOJI_SLOT
                    return (
                      <motion.span
                        key={emoji}
                        aria-hidden="true"
                        className="absolute text-[18px] leading-none"
                        initial={{ scale: 0, rotate: -40, x }}
                        animate={{ scale: 1, rotate: 0, x }}
                        exit={{ scale: 0, transition: { duration: 0.12 } }}
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 18,
                          x: { duration: 0.3, ease: "easeOut" },
                        }}>
                        {emoji}
                      </motion.span>
                    )
                  })}
                </AnimatePresence>
              </span>
            </button>
          </li>
        </React.Fragment>
      )
    })}
  </ol>
)

export default StepDots
