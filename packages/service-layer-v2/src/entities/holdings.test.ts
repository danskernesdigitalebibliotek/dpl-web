import { describe, expect, it } from "vitest"

import { Holdings } from "./holdings"

const fbsHolding = {
  branch: { branchId: "DK-775100", title: "Hovedbiblioteket" },
  lmsPlacement: {
    department: { departmentId: "d", title: "Voksen" },
    location: { locationId: "l", title: "Skønlitteratur" },
    sublocation: { sublocationId: "s", title: "Krimi" },
  },
  logisticsPlacement: ["Hovedbiblioteket", "Voksen", "Krimi"],
  materials: [
    {
      itemNumber: "5001",
      available: true,
      materialGroup: { name: "standard", description: "Standard" },
      periodical: { displayText: "2024, nr. 2", volume: "2", volumeYear: "2024" },
    },
  ],
}

describe("Holdings.createFromFbs", () => {
  it("maps branches, placements and materials to our names", () => {
    const holdings = Holdings.createFromFbs([
      { recordId: "1", reservations: 3, reservable: true, holdings: [fbsHolding] },
    ])

    expect(holdings.get("1")).toEqual({
      recordId: "1",
      reservations: 3,
      reservable: true,
      branches: [
        {
          branchId: "DK-775100",
          title: "Hovedbiblioteket",
          department: "Voksen",
          location: "Skønlitteratur",
          sublocation: "Krimi",
          logisticsPlacement: ["Hovedbiblioteket", "Voksen", "Krimi"],
          materials: [
            {
              itemNumber: "5001",
              available: true,
              materialGroupName: "standard",
              periodical: {
                volume: "2",
                volumeNumber: null,
                volumeYear: "2024",
                displayText: "2024, nr. 2",
              },
            },
          ],
        },
      ],
    })
  })

  it("defaults what FBS may leave out", () => {
    const holdings = Holdings.createFromFbs([
      {
        recordId: "1",
        reservations: 0,
        holdings: [
          {
            branch: fbsHolding.branch,
            materials: [{ itemNumber: "5002" }],
          },
        ],
      },
    ])

    expect(holdings.get("1")).toEqual({
      recordId: "1",
      reservations: 0,
      reservable: true,
      branches: [
        {
          branchId: "DK-775100",
          title: "Hovedbiblioteket",
          department: null,
          location: null,
          sublocation: null,
          logisticsPlacement: [],
          materials: [
            { itemNumber: "5002", available: true, materialGroupName: null, periodical: null },
          ],
        },
      ],
    })
  })

  it("finds records by id whatever order FBS answers in", () => {
    const holdings = Holdings.createFromFbs([
      { recordId: "2", reservations: 1, reservable: false, holdings: [] },
      { recordId: "1", reservations: 0, reservable: true, holdings: [] },
    ])

    expect(holdings.get("1")?.reservable).toBe(true)
    expect(holdings.get("2")?.reservations).toBe(1)
    expect(holdings.get("3")).toBeUndefined()
  })

  it("throws when a branch or an item number is missing", () => {
    expect(() =>
      Holdings.createFromFbs([
        { recordId: "1", reservations: 0, holdings: [{ materials: [{ itemNumber: "1" }] }] },
      ])
    ).toThrow()
    expect(() =>
      Holdings.createFromFbs([
        {
          recordId: "1",
          reservations: 0,
          holdings: [{ branch: fbsHolding.branch, materials: [{}] }],
        },
      ])
    ).toThrow()
  })
})
