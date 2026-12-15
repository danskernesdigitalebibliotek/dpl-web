import { fireEvent, render, screen } from "@testing-library/react"
import React from "react"
import { describe, expect, it, vi } from "vitest"

import FavoriteButton from "@/components/shared/favoriteButton/FavoriteButton"

// SVG files do not load in tests, so the icon stands in as an element that keeps its class.
vi.mock("@/components/shared/icon/Icon", () => ({
  default: ({ className }: { className?: string }) => <svg className={className} />,
}))

describe("FavoriteButton", () => {
  it("names the work in its label", () => {
    render(<FavoriteButton title="Pippi Langstrømpe" />)

    expect(
      screen.getByRole("button", { name: "Tilføj Pippi Langstrømpe til huskeliste" })
    ).toBeTruthy()
  })

  it("is 40px by default", () => {
    render(<FavoriteButton title="Pippi Langstrømpe" />)

    const classes = screen.getByRole("button").className
    expect(classes).toContain("h-[40px]")
    expect(classes).toContain("w-[40px]")
  })

  it("takes another size from the caller instead of the default", () => {
    render(<FavoriteButton title="Pippi Langstrømpe" className="size-8" />)

    const classes = screen.getByRole("button").className
    expect(classes).toContain("size-8")
    expect(classes).not.toContain("h-[40px]")
    expect(classes).not.toContain("w-[40px]")
  })

  it("takes a size for each breakpoint", () => {
    render(<FavoriteButton title="Pippi Langstrømpe" className="size-8 md:size-10" />)

    const classes = screen.getByRole("button").className
    expect(classes).toContain("size-8")
    expect(classes).toContain("md:size-10")
  })

  it("takes its placement from the caller", () => {
    render(<FavoriteButton title="Pippi Langstrømpe" className="absolute top-3 right-3" />)

    const classes = screen.getByRole("button").className
    expect(classes).toContain("absolute")
    expect(classes).toContain("top-3")
    expect(classes).toContain("right-3")
  })

  it("offers to remove the work when it is a favorite", () => {
    render(<FavoriteButton title="Pippi Langstrømpe" isFavorite />)

    expect(
      screen.getByRole("button", { name: "Fjern Pippi Langstrømpe fra huskeliste" })
    ).toBeTruthy()
  })

  it("fills the heart only when the work is a favorite", () => {
    const { container, rerender } = render(<FavoriteButton title="Pippi Langstrømpe" />)
    expect(container.querySelector("svg")?.getAttribute("class")).not.toContain("fill-current")

    rerender(<FavoriteButton title="Pippi Langstrømpe" isFavorite />)
    expect(container.querySelector("svg")?.getAttribute("class")).toContain("fill-current")
  })

  it("reports a click", () => {
    const onClick = vi.fn()
    render(<FavoriteButton title="Pippi Langstrømpe" onClick={onClick} />)

    fireEvent.click(screen.getByRole("button"))

    expect(onClick).toHaveBeenCalledOnce()
  })

  it("ignores a click while it is aria-disabled, and keeps its place in the tab order", () => {
    const onClick = vi.fn()
    render(<FavoriteButton title="Pippi Langstrømpe" onClick={onClick} ariaDisabled />)

    fireEvent.click(screen.getByRole("button"))

    expect(onClick).not.toHaveBeenCalled()
    expect(screen.getByRole("button").getAttribute("aria-disabled")).toBe("true")
    expect((screen.getByRole("button") as HTMLButtonElement).disabled).toBe(false)
  })
})
