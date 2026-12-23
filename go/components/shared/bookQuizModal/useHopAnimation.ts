import { useAnimate, useReducedMotion } from "framer-motion"

// The hop of an answer, see bogfinder-animationer.md: an arc for 72 % of the
// time, then a landing with a squash and a stretch. A place is 0 or 1, and x
// is in % of the element's own width, the distance between the two places.
const DURATION = 0.62
const ARC = Array.from({ length: 17 }, (_, index) => index / 16)
const TIMES = [...ARC.map(t => t * 0.72), 0.82, 0.92, 1]

const keyframes = (from: number, to: number) => {
  const direction = Math.sign(to - from)
  // 48 px between the places, 14 px on the spot.
  const lift = 14 + 34 * Math.abs(to - from)
  return {
    x: [
      ...ARC.map(t => `${(from + (to - from) * t * t * (3 - 2 * t)) * 100}%`),
      ...Array(3).fill(`${to * 100}%`),
    ],
    y: [...ARC.map(t => -lift * 4 * t * (1 - t)), 3, -2, 0],
    rotate: [...ARC.map(t => direction * 5 * Math.sin(Math.PI * t)), 0, 0, 0],
    scaleX: [...ARC.map(() => 1), 1.05, 0.98, 1],
    scaleY: [...ARC.map(() => 1), 0.88, 1.04, 1],
  }
}

// Hops the element with the `data-hop-id` inside `scope` from one place to
// the other, or on the spot. `place` only moves it, as hop does with reduced
// motion.
export const useHopAnimation = () => {
  const [scope, animate] = useAnimate()
  const isReducedMotion = useReducedMotion()

  const place = (id: string, to: number) =>
    animate(`[data-hop-id="${id}"]`, { x: `${to * 100}%` }, { duration: 0 })

  const hop = (id: string, from: number, to: number, delay = 0) =>
    isReducedMotion
      ? place(id, to)
      : animate(`[data-hop-id="${id}"]`, keyframes(from, to), {
          duration: DURATION,
          delay,
          times: TIMES,
          ease: "linear",
        })

  return { scope, hop, place }
}
