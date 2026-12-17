"use client"

import { useRemoveFavorite } from "@danskernesdigitalebibliotek/dpl-service-layer"
import { useCallback, useEffect, useRef, useState } from "react"

import { toast } from "@/components/shared/toaster/Toaster"
import { getFavoriteFailureMessage } from "@/lib/helpers/helper.favorites"

// How long a user can undo a removal before the work is taken off the list.
export const REMOVE_DELAY_MS = 6_000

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
// isRemoved tells which works are off the list.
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
          toast.error(getFavoriteFailureMessage("remove", title))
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
      // The toast stays until the timer or the user closes it, so it is never
      // on screen after the work is off the list.
      const toastId = toast.warning(`${title} er fjernet fra din huskeliste`, {
        button: { label: "Fortryd", onClick: () => undo(workId) },
        duration: Infinity,
      })
      const timer = setTimeout(() => {
        waiting.current.delete(workId)
        toast.dismiss(toastId)
        void takeOffList(workId, title)
      }, REMOVE_DELAY_MS)
      waiting.current.set(workId, { timer, toastId, title })
    },
    [takeOffList, undo]
  )

  // The cleanup below must run only when the component goes away, not when
  // takeOffList changes, so it reaches the latest one through a ref.
  const takeOffListRef = useRef(takeOffList)
  useEffect(() => {
    takeOffListRef.current = takeOffList
  }, [takeOffList])

  useEffect(() => {
    const removals = waiting.current
    const takeOff = takeOffListRef
    return () => {
      removals.forEach(({ timer, toastId, title }, workId) => {
        clearTimeout(timer)
        toast.dismiss(toastId)
        void takeOff.current(workId, title)
      })
      removals.clear()
    }
  }, [])

  return {
    isMarked: (workId: string) => markedIds.has(workId),
    isRemoved: (workId: string) => removedIds.has(workId),
    remove,
    undo,
  }
}
