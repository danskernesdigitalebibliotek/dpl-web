import { describe, expect, it } from "vitest"

import { DigitalRequestFailed } from "./digital-request-failed"

describe("DigitalRequestFailed.createFromPublizonError", () => {
  const error = new Error("Publizon POST failed: 400")

  it("carries Publizon's code and message", () => {
    expect(
      DigitalRequestFailed.createFromPublizonError({ code: 137, message: "Limit" }, error)
    ).toEqual({ failed: true, provider: "publizon", code: 137, message: "Limit" })
  })

  it("fails like any other error when the refusal carries no code", () => {
    expect(() => DigitalRequestFailed.createFromPublizonError(undefined, error)).toThrow(error)
  })
})
