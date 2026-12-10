import { describe, expect, it } from "vitest"

import { municipalityAgencyIdFromUserinfo } from "./userinfo"

describe("municipalityAgencyIdFromUserinfo", () => {
  it("reads the municipality's agency", () => {
    expect(
      municipalityAgencyIdFromUserinfo({
        attributes: { cpr: "0000000000", municipalityAgencyId: "710100" },
      })
    ).toBe("710100")
  })

  it("reads a user without a municipality as none", () => {
    expect(municipalityAgencyIdFromUserinfo({ attributes: {} })).toBeNull()
  })
})
