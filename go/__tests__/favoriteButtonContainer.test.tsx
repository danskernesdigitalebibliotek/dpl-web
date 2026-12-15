import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import React from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import FavoriteButtonContainer from "@/components/shared/favoriteButton/FavoriteButtonContainer"

const WORK_ID = "work-of:870970-basis:1"
const TITLE = "Pippi Langstrømpe"

const config = vi.fn()
const favoriteIds = vi.fn()
const addMutate = vi.fn()
const addPending = vi.fn()
const removeMutate = vi.fn()
const openModal = vi.fn()
const toastError = vi.fn()

vi.mock("@danskernesdigitalebibliotek/dpl-service-layer", async importOriginal => ({
  ...(await importOriginal<typeof import("@danskernesdigitalebibliotek/dpl-service-layer")>()),
  useServiceLayerConfig: () => config(),
  useFavoriteIds: () => favoriteIds(),
  useAddFavorite: () => ({ mutate: addMutate, isPending: addPending() }),
  useRemoveFavorite: () => ({ mutate: removeMutate, isPending: false }),
}))
vi.mock("@/store/modal.store", () => ({ openModal: (...args: unknown[]) => openModal(...args) }))
vi.mock("@/components/shared/toaster/Toaster", () => ({
  toast: { error: (...args: unknown[]) => toastError(...args) },
}))

const button = () => screen.getByRole("button") as HTMLButtonElement

describe("FavoriteButtonContainer", () => {
  beforeEach(() => {
    config.mockReturnValue({ canUseFavorites: true })
    favoriteIds.mockReturnValue({ data: [], isPending: false })
    addPending.mockReturnValue(false)
    render(<FavoriteButtonContainer workId={WORK_ID} title={TITLE} />)
  })

  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it("puts a work that is not on the list on it, by its work id", () => {
    fireEvent.click(button())

    expect(addMutate).toHaveBeenCalledWith(WORK_ID, expect.anything())
    expect(removeMutate).not.toHaveBeenCalled()
  })

  it("says so with a toast when the work cannot be added", () => {
    fireEvent.click(button())
    const { onError } = addMutate.mock.calls[0][1]

    onError()

    expect(toastError).toHaveBeenCalledWith(expect.stringContaining(TITLE))
  })

  describe("when the work is on the list", () => {
    beforeEach(() => {
      cleanup()
      favoriteIds.mockReturnValue({ data: ["other", WORK_ID], isPending: false })
      render(<FavoriteButtonContainer workId={WORK_ID} title={TITLE} />)
    })

    it("offers to remove it", () => {
      expect(button().getAttribute("aria-label")).toBe(`Fjern ${TITLE} fra huskeliste`)
    })

    it("takes it off the list, by its work id", () => {
      fireEvent.click(button())

      expect(removeMutate).toHaveBeenCalledWith(WORK_ID, expect.anything())
      expect(addMutate).not.toHaveBeenCalled()
    })

    it("says so with a toast when the work cannot be removed", () => {
      fireEvent.click(button())
      const { onError } = removeMutate.mock.calls[0][1]

      onError()

      expect(toastError).toHaveBeenCalledWith(expect.stringContaining(TITLE))
    })
  })

  describe("when the user cannot use the list", () => {
    beforeEach(() => {
      cleanup()
      config.mockReturnValue({ canUseFavorites: false })
      favoriteIds.mockReturnValue({ data: undefined, isPending: true })
      render(<FavoriteButtonContainer workId={WORK_ID} title={TITLE} />)
    })

    it("asks them to log in instead of changing the list", () => {
      expect(button().disabled).toBe(false)

      fireEvent.click(button())

      expect(openModal).toHaveBeenCalledWith("FavoriteLoginModal", { title: TITLE })
      expect(addMutate).not.toHaveBeenCalled()
    })
  })

  it("asks for a login when only isPatronAuthenticated is set, and it is false", () => {
    cleanup()
    config.mockReturnValue({ isPatronAuthenticated: false })
    render(<FavoriteButtonContainer workId={WORK_ID} title={TITLE} />)

    fireEvent.click(button())

    expect(openModal).toHaveBeenCalledWith("FavoriteLoginModal", { title: TITLE })
    expect(addMutate).not.toHaveBeenCalled()
  })

  it("ignores a click until the list has arrived, without looking unavailable", () => {
    cleanup()
    favoriteIds.mockReturnValue({ data: undefined, isPending: true })
    render(<FavoriteButtonContainer workId={WORK_ID} title={TITLE} />)

    fireEvent.click(button())

    expect(addMutate).not.toHaveBeenCalled()
    expect(removeMutate).not.toHaveBeenCalled()
    expect(button().getAttribute("aria-disabled")).toBeNull()
  })

  it("ignores a click while a change is under way, and says so", () => {
    cleanup()
    addPending.mockReturnValue(true)
    render(<FavoriteButtonContainer workId={WORK_ID} title={TITLE} />)

    fireEvent.click(button())

    expect(button().getAttribute("aria-disabled")).toBe("true")
    expect(addMutate).not.toHaveBeenCalled()
  })
})
