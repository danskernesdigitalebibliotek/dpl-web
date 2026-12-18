import { render } from "@testing-library/react"
import React from "react"
import { describe, expect, it } from "vitest"

import WorkCard, { WorkCardEmpty, WorkCardSkeleton } from "@/components/shared/workCard/WorkCard"

const renderCard = (props: { compact?: boolean; className?: string } = {}) =>
  render(
    <WorkCard title="Pippi Langstrømpe" covers={undefined as never} materialTypes={[]} {...props} />
  )

const card = () => document.querySelector('[data-cy="work-card"]') as HTMLElement

describe("WorkCard", () => {
  it("is 5:8 with 24px extra above the cover on mobile and 20px from md", () => {
    renderCard()

    expect(card().className).toContain("aspect-5/8")
    expect(card().className).toContain("pt-[calc(15%+24px)]")
    expect(card().className).toContain("md:pt-[calc(15%+20px)]")
  })

  it("is 5:7 with 12px extra above the cover on mobile when compact", () => {
    renderCard({ compact: true })

    expect(card().className).toContain("aspect-5/7")
    expect(card().className).not.toContain("aspect-5/8")
    expect(card().className).toContain("pt-[calc(15%+12px)]")
    expect(card().className).not.toContain("pt-[calc(15%+24px)]")
    expect(card().className).toContain("md:pt-[calc(15%+20px)]")
  })

  it("adds the caller's classes to its own", () => {
    renderCard({ className: "shadow-stacked-card" })

    expect(card().className).toContain("shadow-stacked-card")
    expect(card().className).toContain("aspect-5/8")
  })
})

describe("WorkCardSkeleton and WorkCardEmpty", () => {
  it("follow the card's ratio", () => {
    const { container: skeleton } = render(<WorkCardSkeleton />)
    expect(skeleton.querySelector(".aspect-5\\/8")).not.toBeNull()

    const { container: compactSkeleton } = render(<WorkCardSkeleton compact />)
    expect(compactSkeleton.querySelector(".aspect-5\\/7")).not.toBeNull()

    const { container: empty } = render(<WorkCardEmpty />)
    expect(empty.querySelector(".aspect-5\\/8")).not.toBeNull()

    const { container: compactEmpty } = render(<WorkCardEmpty compact />)
    expect(compactEmpty.querySelector(".aspect-5\\/7")).not.toBeNull()
  })
})
