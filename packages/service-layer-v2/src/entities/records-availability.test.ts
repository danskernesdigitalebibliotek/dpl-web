import { describe, expect, it } from "vitest"

import { RecordsAvailability } from "./records-availability"

const record = (recordId: string, available: boolean) => ({
  recordId,
  available,
  reservable: true,
  reservations: 2,
})

describe("RecordsAvailability.createFromFbs", () => {
  it("keeps FBS's order and finds a record by id", () => {
    const result = RecordsAvailability.createFromFbs([record("2", false), record("1", true)])

    expect(result.records.map(r => r.recordId)).toEqual(["2", "1"])
    expect(result.get("1")).toEqual(record("1", true))
    expect(result.get("3")).toBeUndefined()
  })

  it("throws when a field has the wrong type", () => {
    expect(() =>
      RecordsAvailability.createFromFbs([{ ...record("1", true), reservations: "2" }])
    ).toThrow()
    expect(() => RecordsAvailability.createFromFbs({})).toThrow()
  })

  it("reads a field FBS leaves out as no", () => {
    const [status] = RecordsAvailability.createFromFbs([{ recordId: "1" }]).records
    expect(status).toEqual({ recordId: "1", available: false, reservable: false, reservations: 0 })
  })
})
