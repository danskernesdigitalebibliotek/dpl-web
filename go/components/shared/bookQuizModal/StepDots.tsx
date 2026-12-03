import { AnimatePresence, motion } from "framer-motion"
import React from "react"

import { cn } from "@/lib/helpers/helper.cn"

// The size of a circle, and the room each further emoji in it takes, in px.
const CIRCLE_SIZE = 36
const EMOJI_SLOT = 20

type TStepDotsProps = {
  // One per question: the emojis of its chosen answers, see getStepEmojis.
  emojis: string[][]
  current: number
  // The furthest question that can be jumped to, see getFurthestStep.
  furthest: number
  onSelect: (index: number) => void
}

// Progress through the quiz, joined by a line. Questions ahead are small dots,
// which grow into white circles when reached; the current one is the biggest.
// A circle shows the emoji of its answer once chosen. With several answers it
// widens into a pill with all of their emojis. Reached questions can be jumped
// to, back and forward again.
//
// Every step keeps its element in all states, and every change is animated: the
// dots change by scaling, a circle widens with a transition, which moves the
// other steps along with it, the line fills from the left as its step is
// reached, and an emoji pops in and slides aside for the next one.
//
// What is not reached yet is drawn in the theme's own greys, one for light and
// one for dark mode, and not in a toned-down text colour.
const StepDots = ({ emojis, current, furthest, onSelect }: TStepDotsProps) => (
  // As wide as the bar it is in, whatever is in it, so on a narrow screen a
  // long pill makes the lines shorter, and not the bar wider.
  <ol
    className="flex w-full items-center justify-center contain-inline-size"
    aria-label={`Spørgsmål ${current + 1} af ${emojis.length}`}>
    {emojis.map((stepEmojis, index) => {
      const isReached = index <= Math.max(current, furthest)
      const isCurrent = index === current
      const shownEmojis = isReached ? stepEmojis : []

      return (
        <React.Fragment key={index}>
          {index > 0 && (
            // Reaches in under the circles on both sides, so it meets the small
            // dots at their edge and is covered by the big ones. The lines are
            // what gives when there is too little room, all of them alike, but
            // not so far that the circles meet. An item of its own for that,
            // hidden from screen readers, so the list still has one item per
            // question.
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
                {/* Every emoji is placed from the middle, and moved to its place
                    in the row, so the others slide aside when one comes or
                    goes. */}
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
                          // In step with the circle as it widens.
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
