"use client"

// PROTOTYPE — throwaway, not for merge. A floating bar that switches between
// the variants of a prototype through the `variant` search param. Only shown
// on localhost. Delete it together with the prototype that uses it.
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import React, { useEffect, useSyncExternalStore } from "react"

export type TPrototypeVariant = { key: string; name: string }

type TPrototypeSwitcherProps = {
  variants: TPrototypeVariant[]
  current: string
}

const subscribe = () => () => {}

const PrototypeSwitcher = ({ variants, current }: TPrototypeSwitcherProps) => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const isLocal = useSyncExternalStore(
    subscribe,
    () => window.location.hostname === "localhost",
    () => false
  )

  const index = Math.max(
    variants.findIndex(variant => variant.key === current),
    0
  )

  const go = (step: number) => {
    const next = variants[(index + step + variants.length) % variants.length]
    const params = new URLSearchParams(searchParams.toString())
    params.set("variant", next.key)
    router.replace(`${pathname}?${params.toString()}`, { scroll: false })
  }

  useEffect(() => {
    const handleKeydown = (event: KeyboardEvent) => {
      const focused = document.activeElement
      if (
        focused instanceof HTMLElement &&
        (["INPUT", "TEXTAREA"].includes(focused.tagName) || focused.isContentEditable)
      ) {
        return
      }
      if (event.key === "ArrowLeft") go(-1)
      if (event.key === "ArrowRight") go(1)
    }
    window.addEventListener("keydown", handleKeydown)
    return () => window.removeEventListener("keydown", handleKeydown)
  })

  if (!isLocal) return null

  return (
    <div
      className="fixed bottom-4 left-1/2 z-[1000] flex -translate-x-1/2 items-center gap-3
        rounded-full bg-black px-2 py-2 font-mono text-[13px] whitespace-nowrap text-white
        shadow-lg">
      <button
        type="button"
        aria-label="Forrige variant"
        className="h-8 w-8 cursor-pointer rounded-full hover:bg-white/20"
        onClick={() => go(-1)}>
        ←
      </button>
      <span>
        {variants[index].key} — {variants[index].name} ({index + 1}/{variants.length})
      </span>
      <button
        type="button"
        aria-label="Næste variant"
        className="h-8 w-8 cursor-pointer rounded-full hover:bg-white/20"
        onClick={() => go(1)}>
        →
      </button>
    </div>
  )
}

export default PrototypeSwitcher
