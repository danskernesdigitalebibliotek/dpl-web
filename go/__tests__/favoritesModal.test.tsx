import type { Favorite } from "@danskernesdigitalebibliotek/dpl-service-layer"
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import React from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import FavoritesModal from "@/components/shared/favoritesModal/FavoritesModal"
import { REMOVE_DELAY_MS } from "@/components/shared/favoritesModal/useRemoveFavoriteWithUndo"

const removeFavorite = vi.fn()
const toastWarning = vi.fn()
const toastDismiss = vi.fn()
const toastError = vi.fn()

vi.mock("@danskernesdigitalebibliotek/dpl-service-layer", async importOriginal => ({
  ...(await importOriginal<typeof import("@danskernesdigitalebibliotek/dpl-service-layer")>()),
  useRemoveFavorite: () => ({ mutateAsync: removeFavorite }),
}))
vi.mock("@/components/shared/toaster/Toaster", () => ({
  toast: {
    warning: (...args: unknown[]) => toastWarning(...args),
    dismiss: (...args: unknown[]) => toastDismiss(...args),
    error: (...args: unknown[]) => toastError(...args),
  },
}))
vi.mock("@/components/shared/responsiveDialog/ResponsiveDialog", () => ({
  default: ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div>
      <h2>{title}</h2>
      {children}
    </div>
  ),
}))
vi.mock("@/components/shared/coverPicture/CoverPicture", () => ({ CoverPicture: () => <span /> }))
vi.mock("@/components/shared/icon/Icon", () => ({ default: () => <svg /> }))

const noCover = { thumbnail: null, xSmall: null, small: null, medium: null, large: null }

const favorites: Favorite[] = [
  {
    workId: "work-of:870970-basis:1",
    title: "Ilddåb",
    authors: ["Andrzej Sapkowski"],
    cover: noCover,
  },
  { workId: "work-of:870970-basis:2", title: "Hobbitten", authors: [], cover: noCover },
]

const heartOf = (title: string) =>
  screen.getByRole("button", { name: new RegExp(`${title} (fra|til) huskeliste`) })

const rowOf = (title: string) => screen.getByRole("link", { name: new RegExp(title) })

// The button the toast offers the user.
const undo = () => act(() => toastWarning.mock.calls.at(-1)?.[1].button.onClick())

const waitFor = (ms: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
  })

describe("FavoritesModal", () => {
  beforeEach(() => {
    vi.useFakeTimers()
    removeFavorite.mockResolvedValue(undefined)
    toastWarning.mockReturnValue("toast-1")
  })

  afterEach(() => {
    cleanup()
    vi.useRealTimers()
    vi.clearAllMocks()
  })

  const renderModal = () => render(<FavoritesModal open onClose={() => {}} favorites={favorites} />)

  it("counts the works in the title and links each row to its work page", () => {
    renderModal()

    expect(
      screen.getByRole("heading", { name: "Bøger, jeg vil huske til senere (2)" })
    ).toBeTruthy()
    expect(rowOf("Ilddåb").getAttribute("href")).toBe("/work/work-of%3A870970-basis%3A1")
    expect(rowOf("Ilddåb").textContent).toContain("Af Andrzej Sapkowski")
  })

  it("dims the row and offers to undo, but waits to take the work off the list", async () => {
    renderModal()

    fireEvent.click(heartOf("Ilddåb"))

    expect(rowOf("Ilddåb").className).toContain("opacity-35")
    expect(toastWarning).toHaveBeenCalledWith("Ilddåb er fjernet fra din huskeliste", {
      button: { label: "Fortryd", onClick: expect.any(Function) },
      duration: Infinity,
    })
    await waitFor(REMOVE_DELAY_MS - 1)
    expect(removeFavorite).not.toHaveBeenCalled()
  })

  it("takes the work off the list when the time is up, and only then drops its row and stops counting it", async () => {
    renderModal()

    fireEvent.click(heartOf("Ilddåb"))
    expect(screen.getByRole("heading", { name: /\(2\)/ })).toBeTruthy()
    expect(screen.getByText("Ilddåb")).toBeTruthy()
    await waitFor(REMOVE_DELAY_MS)

    expect(removeFavorite).toHaveBeenCalledExactlyOnceWith("work-of:870970-basis:1")
    expect(screen.getByRole("heading", { name: /\(1\)/ })).toBeTruthy()
    expect(screen.queryByText("Ilddåb")).toBeNull()
    expect(toastDismiss).toHaveBeenCalledWith("toast-1")
  })

  it("keeps the work when the user undoes the removal in time", async () => {
    renderModal()

    fireEvent.click(heartOf("Ilddåb"))
    undo()
    await waitFor(REMOVE_DELAY_MS * 2)

    expect(removeFavorite).not.toHaveBeenCalled()
    expect(toastDismiss).toHaveBeenCalledWith("toast-1")
    expect(rowOf("Ilddåb").className).not.toContain("opacity-35")
  })

  it("keeps the work when the user clicks the heart of a work on its way off the list", async () => {
    renderModal()

    fireEvent.click(heartOf("Ilddåb"))
    fireEvent.click(heartOf("Ilddåb"))
    await waitFor(REMOVE_DELAY_MS * 2)

    expect(removeFavorite).not.toHaveBeenCalled()
    expect(toastDismiss).toHaveBeenCalledWith("toast-1")
    expect(rowOf("Ilddåb").className).not.toContain("opacity-35")
  })

  it("takes the works waiting off the list when the modal goes away", () => {
    const { unmount } = renderModal()

    fireEvent.click(heartOf("Ilddåb"))
    unmount()

    expect(removeFavorite).toHaveBeenCalledExactlyOnceWith("work-of:870970-basis:1")
    expect(toastDismiss).toHaveBeenCalledWith("toast-1")
  })

  it("gives the row back and says so when the work cannot be taken off the list", async () => {
    removeFavorite.mockRejectedValue(new Error("down"))
    renderModal()

    fireEvent.click(heartOf("Ilddåb"))
    await waitFor(REMOVE_DELAY_MS)

    expect(toastError).toHaveBeenCalledWith(expect.stringContaining("Ilddåb"))
    expect(rowOf("Ilddåb").className).not.toContain("opacity-35")
  })
})
