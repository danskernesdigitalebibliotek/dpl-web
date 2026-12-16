import { describe, expect, it } from "vitest"

import { bookCount } from "@/lib/helpers/helper.count"

describe("bookCount", () => {
  it("says one book in the singular and every other number in the plural", () => {
    expect([0, 1, 7].map(bookCount)).toEqual(["0 bøger", "1 bog", "7 bøger"])
  })
})
