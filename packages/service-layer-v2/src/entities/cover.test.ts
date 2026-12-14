import { describe, expect, it } from "vitest"

import { Covers } from "./cover"

describe("Covers.createFromFbi", () => {
  it("looks covers up by pid, with null for a size FBI has no url for", () => {
    expect(
      Covers.createFromFbi({
        manifestations: [
          {
            pid: "870970-basis:1",
            cover: { xSmall: { url: "xs.jpg" }, small: { url: null }, medium: null },
          },
          null,
        ],
      })
    ).toEqual({ "870970-basis:1": { xSmall: "xs.jpg", small: null, medium: null, large: null } })
  })
})
