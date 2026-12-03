import React from "react"

import { cn } from "@/lib/helpers/helper.cn"

type TBookQuizFloatingEmojiProps = {
  emoji: string
  // The tilt of the emoji, in degrees. It keeps it while it moves.
  r?: number
  // How far the emoji moves from its place and back, in px. Straight up when
  // only dy is given.
  dx?: number
  dy?: number
  // Seconds before the emoji starts, so emojis shown together are out of step.
  delay?: number
  className?: string
}

// An emoji that slowly moves a little away from its place and back, see the
// pop animation in theme.css. The movement of the loose emojis of the book
// quiz: around the girl in the quiz and on the result page, and in the teaser.
// Not for the emojis inside buttons. Reduced motion keeps it still, with its
// tilt. The animation is on transform, so the emoji can't be placed with a
// transform of its own.
const BookQuizFloatingEmoji = ({
  emoji,
  r = 0,
  dx = 0,
  dy = -6,
  delay = 0,
  className,
}: TBookQuizFloatingEmojiProps) => (
  <span
    aria-hidden="true"
    className={cn(
      `animate-pop inline-block [transform:rotate(var(--r))] leading-none
      motion-reduce:animate-none`,
      className
    )}
    style={
      {
        "--r": `${r}deg`,
        "--dx": `${dx}px`,
        "--dy": `${dy}px`,
        animationDelay: `${delay}s`,
      } as React.CSSProperties
    }>
    {emoji}
  </span>
)

export default BookQuizFloatingEmoji
