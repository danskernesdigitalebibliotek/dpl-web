import { describe, expect, it } from "vitest"

import { PlaceCopyResult, SubmitOrderResult } from "./order-result"

describe("SubmitOrderResult.createFromFbi", () => {
  it("reads the status", () => {
    expect(SubmitOrderResult.createFromFbi({ submitOrder: { status: "OWNED_ACCEPTED" } })).toEqual({
      status: "OWNED_ACCEPTED",
    })
  })

  it("treats no order as a failure", () => {
    expect(() => SubmitOrderResult.createFromFbi({ submitOrder: null })).toThrow()
  })
})

describe("PlaceCopyResult.createFromFbi", () => {
  it("reads the status", () => {
    expect(PlaceCopyResult.createFromFbi({ elba: { placeCopyRequest: { status: "OK" } } })).toEqual(
      { status: "OK" }
    )
  })
})
