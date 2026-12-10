import { describe, expect, it } from "vitest"

import { DigitalReservation } from "./digital-reservation"

describe("DigitalReservation.createFromPublizonReservations", () => {
  const reservation = (identifier: string, status: number) => ({
    identifier,
    status,
    createdDateUtc: "2025-01-01T00:00:00Z",
    expectedRedeemDateUtc: null,
  })

  it("keeps only the queued reservations, cancelled by their identifier", () => {
    expect(
      DigitalReservation.createFromPublizonReservations({
        reservations: [
          reservation("queued", 1),
          reservation("redeemable", 2),
          reservation("redeemed", 3),
          reservation("cancelled", 4),
          reservation("expired", 5),
        ],
      })
    ).toEqual([
      {
        provider: "publizon",
        id: "queued",
        materialId: "queued",
        materialType: null,
        createdDate: "2025-01-01T00:00:00Z",
        expectedLoanDate: null,
        offerId: undefined,
        offerExpiresAt: undefined,
      },
    ])
  })
})
