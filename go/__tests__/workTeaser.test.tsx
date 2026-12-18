import { cleanup, render, screen } from "@testing-library/react"
import React from "react"
import { afterEach, describe, expect, it, vi } from "vitest"

import WorkTeaser, { TWorkTeaserProps } from "@/components/shared/workTeaser/WorkTeaser"
import { eBookManifestationFactory } from "@/cypress/factories/fbi/factory-parts/manifestations"
import { WorkTeaserSearchPageFragment } from "@/lib/graphql/generated/fbi/graphql"

// The heart has its own tests and needs the service layer.
vi.mock("@/components/shared/favoriteButton/FavoriteButtonContainer", () => ({
  default: () => null,
}))

const props: TWorkTeaserProps = {
  workId: "work-of:870970-basis:1",
  title: "Udgavens titel",
  creators: [
    { __typename: "Person", display: "Forfatter Forfattersen" },
  ] as unknown as WorkTeaserSearchPageFragment["creators"],
  url: "/work/work-of:870970-basis:1?type=EBOOK",
  cover: eBookManifestationFactory.build().cover,
  materialTypes: [{ iconName: "ebook", isCostFree: false }],
}

describe("WorkTeaser", () => {
  afterEach(cleanup)

  it("shows the title and creators, linking to the work page", () => {
    render(<WorkTeaser {...props} />)

    const link = screen.getByRole("link")
    expect(link.getAttribute("href")).toBe(props.url)
    expect(link.getAttribute("aria-busy")).toBe("false")
    expect(screen.getAllByText("Udgavens titel").length).toBeGreaterThan(0)
    expect(screen.getByText("Forfatter Forfattersen")).toBeTruthy()
  })

  it("shows only the skeleton while waiting, keeping the link", () => {
    render(<WorkTeaser {...props} isWaiting />)

    const link = screen.getByRole("link")
    expect(link.getAttribute("href")).toBe(props.url)
    expect(link.getAttribute("aria-busy")).toBe("true")
    expect(screen.queryByText("Udgavens titel")).toBeNull()
    expect(screen.queryByText("Forfatter Forfattersen")).toBeNull()
  })
})
