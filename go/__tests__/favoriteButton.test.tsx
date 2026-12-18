import { render, screen } from "@testing-library/react"
import React from "react"
import { describe, expect, it } from "vitest"

import FavoriteButton from "@/components/shared/favoriteButton/FavoriteButton"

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
})
