"use client"

import { useRemoveFavorite } from "@danskernesdigitalebibliotek/dpl-service-layer"
import React, { useCallback, useEffect, useRef, useState } from "react"

import { Button } from "@/components/shared/button/Button"
import { toast } from "@/components/shared/toaster/Toaster"

// How long a user can undo a removal before the work is taken off the list.
export const REMOVE_DELAY_MS = 10_000

type TWaitingRemoval = {
  timer: ReturnType<typeof setTimeout>
  toastId: string | number
  title: string
}

const withId = (ids: Set<string>, workId: string) => new Set(ids).add(workId)

const withoutId = (ids: Set<string>, workId: string) => {
  const rest = new Set(ids)
  rest.delete(workId)
  return rest
}

// Takes works off the favorites list a short while after the user asks, so the
// user can undo it. A work is marked at once and stays marked; a toast offers
// to undo, and the work is taken off the list when the time is up. Removals
// still waiting when the component goes away are carried out then.
export const useRemoveFavoriteWithUndo = () => {
  const { mutateAsync } = useRemoveFavorite()
  const waiting = useRef(new Map<string, TWaitingRemoval>())
  // Works the user has asked to remove, and the ones that are off the list.
  const [markedIds, setMarkedIds] = useState(() => new Set<string>())
  const [removedIds, setRemovedIds] = useState(() => new Set<string>())

  const takeOffList = useCallback(
    (workId: string, title: string) =>
      mutateAsync(workId)
        .then(() => setRemovedIds(ids => withId(ids, workId)))
        .catch(() => {
          setMarkedIds(ids => withoutId(ids, workId))
          toast.error(`${title} kunne ikke fjernes fra huskelisten. Prøv igen senere.`)
        }),
    [mutateAsync]
  )

  const undo = useCallback((workId: string) => {
    const removal = waiting.current.get(workId)
    if (!removal) return

    clearTimeout(removal.timer)
    toast.dismiss(removal.toastId)
    waiting.current.delete(workId)
    setMarkedIds(ids => withoutId(ids, workId))
  }, [])

  const remove = useCallback(
    (workId: string, title: string) => {
      if (waiting.current.has(workId)) return

      setMarkedIds(ids => withId(ids, workId))
      const toastId = toast.info(
        <div className="flex w-full items-center justify-between gap-4">
          <span>Fjernet fra din liste</span>
          <Button size="sm" onClick={() => undo(workId)}>
            Fortryd
          </Button>
        </div>,
        { duration: REMOVE_DELAY_MS }
      )
      const timer = setTimeout(() => {
        waiting.current.delete(workId)
        void takeOffList(workId, title)
      }, REMOVE_DELAY_MS)
      waiting.current.set(workId, { timer, toastId, title })
    },
    [takeOffList, undo]
  )

  useEffect(() => {
    const removals = waiting.current
    return () => {
      removals.forEach(({ timer, toastId, title }, workId) => {
        clearTimeout(timer)
        toast.dismiss(toastId)
        void takeOffList(workId, title)
      })
      removals.clear()
    }
  }, [takeOffList])

  return {
    isMarked: (workId: string) => markedIds.has(workId),
    removedCount: removedIds.size,
    remove,
  }
}
