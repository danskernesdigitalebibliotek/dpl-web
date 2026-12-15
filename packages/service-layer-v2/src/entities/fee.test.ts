import { describe, expect, it } from "vitest"

import { Fee } from "./fee"

describe("Fee.createFromFbsFees", () => {
  it("maps an empty list", () => {
    expect(Fee.createFromFbsFees([])).toEqual([])
  })

  it("maps fee details to the domain shape", () => {
    const raw = [
      {
        feeId: 7,
        amount: 58,
        creationDate: "2026-06-01",
        dueDate: "2026-07-01",
        reasonMessage: "Overskredet afleveringsfrist",
        type: "fee",
        payableByClient: false,
        materials: [{ materialItemNumber: "5001234567" }, { materialItemNumber: "5001234568" }],
      },
    ]

    expect(Fee.createFromFbsFees(raw)).toEqual([
      {
        id: 7,
        amount: 58,
        creationDate: "2026-06-01",
        dueDate: "2026-07-01",
        reasonMessage: "Overskredet afleveringsfrist",
        type: "fee",
        payableByClient: false,
        materialCount: 2,
      },
    ])
  })

  it("maps missing dueDate and materials to undefined and zero", () => {
    const raw = [
      {
        feeId: 8,
        amount: 25.5,
        creationDate: "2026-06-01",
        reasonMessage: "Erstatning",
        type: "compensation",
        payableByClient: true,
      },
    ]

    const [fee] = Fee.createFromFbsFees(raw)
    expect(fee.dueDate).toBeUndefined()
    expect(fee.materialCount).toBe(0)
  })

  it("keeps unrecognized fee types as-is for the consumer to bucket", () => {
    const raw = [
      {
        feeId: 9,
        amount: 10,
        creationDate: "2026-06-01",
        reasonMessage: "",
        type: "someUndocumentedType",
        payableByClient: true,
        materials: [],
      },
    ]

    expect(Fee.createFromFbsFees(raw)[0].type).toBe("someUndocumentedType")
  })

  it("throws on non-array input", () => {
    expect(() => Fee.createFromFbsFees({})).toThrow()
    expect(() => Fee.createFromFbsFees(null)).toThrow()
  })

  it("throws on missing required fields", () => {
    expect(() => Fee.createFromFbsFees([{ feeId: 1, amount: 10 }])).toThrow()
  })
})
