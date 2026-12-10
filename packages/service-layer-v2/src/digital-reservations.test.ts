import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { createDigitalReservation, getDigitalReservations } from "./digital-reservations"
import { mockJsonResponse, routeFetch } from "./test-utils"
import type { DigitalProvider, ServiceLayerConfig } from "./types"

const configFor = (provider: DigitalProvider): ServiceLayerConfig => ({
  getBaseUrl: service => `https://${service}.example`,
  getAuthHeader: () => "Bearer abc",
  getDigitalProvider: () => provider,
})

const catalogueKnowsNothing = () => mockJsonResponse({ data: { complexSearch: { works: [] } } })

describe("createDigitalReservation", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("refuses a Publizon reservation without the patron's contact details", async () => {
    await expect(createDigitalReservation(configFor("publizon"), "978")).rejects.toThrow(
      "contact details"
    )
    expect(fetch).not.toHaveBeenCalled()
  })

  it("leaves the contact details out of a Biblio reservation", async () => {
    vi.mocked(fetch).mockImplementation(
      routeFetch({
        "https://biblio.example": () => mockJsonResponse({ status: "reservable" }),
        "https://fbi.example": catalogueKnowsNothing,
      })
    )

    await createDigitalReservation(configFor("biblio"), "978", { email: "a@b.dk" })

    const biblioCall = vi
      .mocked(fetch)
      .mock.calls.find(([url]) => String(url).startsWith("https://biblio.example"))
    expect(biblioCall?.[1]?.body).toBe(JSON.stringify({ material_id: "978" }))
  })
})

describe("getDigitalReservations", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("merges the reservations of both providers on a library that lends through Biblio", async () => {
    vi.mocked(fetch).mockImplementation(
      routeFetch({
        "https://biblio.example": () =>
          mockJsonResponse({
            reservations: [
              {
                id: "res-1",
                material_id: "111",
                material_type: "ebook",
                timestamp: "2026-01-01",
                loan_date: "2026-02-01",
              },
            ],
            pagination: {},
          }),
        "https://publizon.example": () =>
          mockJsonResponse({
            reservations: [{ identifier: "222", status: 1, createdDateUtc: "2025-01-01" }],
          }),
      })
    )

    const { reservations } = await getDigitalReservations(configFor("biblio"))

    expect(reservations.map(reservation => [reservation.provider, reservation.materialId])).toEqual(
      [
        ["biblio", "111"],
        ["publizon", "222"],
      ]
    )
  })
})
