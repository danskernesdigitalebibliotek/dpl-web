import React from "react"

import { cn } from "@/lib/helpers/helper.cn"

type TBookQuizFloatingEmojiProps = {
  emoji: string
  // Tilt in degrees.
  r?: number
  // How far it moves and back, in px.
  dx?: number
  dy?: number
  // Seconds, so emojis shown together are out of step.
  delay?: number
  className?: string
}

// Floats a little away and back, see the pop animation in theme.css. Not for
// emojis in buttons. Animates transform, so don't place it with one.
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
