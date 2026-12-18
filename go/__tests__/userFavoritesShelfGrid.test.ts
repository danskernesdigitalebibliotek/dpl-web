import { describe, expect, it } from "vitest"

import {
  RESPONSIVE_SHELF_SPACING,
  SHELF_SPACING,
} from "@/components/shared/userFavorites/shelfGrid"

// The classes of a shelf's spacing, less the width of a column, which only the shelves of a reol have.
const tokens = (classes: string) => classes.split(" ").filter(token => !token.startsWith("[--col:"))

describe("SHELF_SPACING", () => {
  it("is what the responsive spacing of the empty shelf and the skeleton is made of", () => {
    const responsive = tokens(RESPONSIVE_SHELF_SPACING)

    const mobile = tokens(SHELF_SPACING.mobile)
    const tablet = tokens(SHELF_SPACING.tablet)

    expect(mobile.every(token => responsive.includes(token))).toBe(true)
    expect(
      tablet
        .filter(token => !mobile.includes(token))
        .every(token => responsive.includes(`md:${token}`))
    ).toBe(true)
  })

  it("gives the desktop reol the room of the tablet reol", () => {
    expect(tokens(SHELF_SPACING.desktop)).toEqual(tokens(SHELF_SPACING.tablet))
  })
})
