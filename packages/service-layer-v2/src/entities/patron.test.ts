import { describe, expect, it } from "vitest"

import { Patron, fbsPatronUpdate } from "./patron"

const fullPatronBody = {
  authenticateStatus: "VALID" as const,
  patron: {
    patronId: 123,
    name: "Test User",
    preferredPickupBranch: "DK-761500",
    emailAddress: "user@example.com",
    phoneNumber: "+4512345678",
    receiveSms: true,
  },
}

describe("Patron.createFromFbs", () => {
  it("maps a VALID patron to a Patron with isLocked=false and all contact fields", () => {
    expect(Patron.createFromFbs(fullPatronBody)).toEqual({
      id: 123,
      name: "Test User",
      isLocked: false,
      isBlocked: false,
      pickupBranchId: "DK-761500",
      emailAddress: "user@example.com",
      phoneNumber: "+4512345678",
      receiveSms: true,
    })
  })

  it("maps a LOANER_LOCKED_OUT patron to a Patron with isLocked=true", () => {
    expect(
      Patron.createFromFbs({
        ...fullPatronBody,
        authenticateStatus: "LOANER_LOCKED_OUT",
      })
    ).toEqual({
      id: 123,
      name: "Test User",
      isLocked: true,
      isBlocked: false,
      pickupBranchId: "DK-761500",
      emailAddress: "user@example.com",
      phoneNumber: "+4512345678",
      receiveSms: true,
    })
  })

  it("returns undefined when authenticateStatus is INVALID (no patron object)", () => {
    expect(Patron.createFromFbs({ authenticateStatus: "INVALID" })).toBeUndefined()
  })

  it("returns undefined when the patron object is missing on any status", () => {
    expect(Patron.createFromFbs({ authenticateStatus: "VALID" })).toBeUndefined()
    expect(Patron.createFromFbs({ authenticateStatus: "LOANER_LOCKED_OUT" })).toBeUndefined()
  })

  it("maps a patron with optional fields missing (name, email, phone are all optional)", () => {
    expect(
      Patron.createFromFbs({
        authenticateStatus: "VALID",
        patron: { patronId: 123, preferredPickupBranch: "DK-761500" },
      })
    ).toEqual({
      id: 123,
      name: undefined,
      isLocked: false,
      isBlocked: false,
      pickupBranchId: "DK-761500",
      emailAddress: undefined,
      phoneNumber: undefined,
      receiveSms: undefined,
    })
  })

  it("maps receiveSms=false through rather than coercing it to undefined", () => {
    expect(
      Patron.createFromFbs({
        ...fullPatronBody,
        patron: { ...fullPatronBody.patron, receiveSms: false },
      })
    ).toEqual({
      id: 123,
      name: "Test User",
      isLocked: false,
      isBlocked: false,
      pickupBranchId: "DK-761500",
      emailAddress: "user@example.com",
      phoneNumber: "+4512345678",
      receiveSms: false,
    })
  })

  it("ignores additional fields on the upstream patron object", () => {
    expect(
      Patron.createFromFbs({
        authenticateStatus: "VALID",
        patron: {
          ...fullPatronBody.patron,
          patronId: 123,
          defaultInterestPeriod: 180,
        },
      })
    ).toEqual({
      id: 123,
      name: "Test User",
      isLocked: false,
      isBlocked: false,
      pickupBranchId: "DK-761500",
      emailAddress: "user@example.com",
      phoneNumber: "+4512345678",
      receiveSms: true,
    })
  })

  it("maps the remaining settings through", () => {
    expect(
      Patron.createFromFbs({
        ...fullPatronBody,
        patron: {
          ...fullPatronBody.patron,
          receiveEmail: true,
          receivePostalMail: false,
          preferredLanguage: "da",
        },
      })
    ).toMatchObject({ receiveEmail: true, receivePostalMail: false, preferredLanguage: "da" })
  })

  it("is blocked when blockStatus has an entry, not when it is empty or null", () => {
    const withBlockStatus = (blockStatus: unknown) =>
      Patron.createFromFbs({ ...fullPatronBody, patron: { ...fullPatronBody.patron, blockStatus } })

    expect(
      withBlockStatus([{ blockedReason: "U", blockedSince: "2026-01-01", message: "" }])?.isBlocked
    ).toBe(true)
    expect(withBlockStatus([])?.isBlocked).toBe(false)
    expect(withBlockStatus(null)?.isBlocked).toBe(false)
  })

  it("throws when patronId is missing", () => {
    expect(() =>
      Patron.createFromFbs({ authenticateStatus: "VALID", patron: { preferredPickupBranch: "x" } })
    ).toThrow()
  })

  it("throws on an unknown authenticateStatus", () => {
    expect(() =>
      Patron.createFromFbs({ ...fullPatronBody, authenticateStatus: "SUSPENDED" })
    ).toThrow()
  })

  it("throws on a missing authenticateStatus", () => {
    expect(() => Patron.createFromFbs({})).toThrow()
  })

  it("throws when preferredPickupBranch is missing from the patron object", () => {
    expect(() =>
      Patron.createFromFbs({
        authenticateStatus: "VALID",
        patron: { name: "Test User" },
      })
    ).toThrow()
  })

  it("coerces null email/phone/receiveSms to undefined (FBS sends null for missing)", () => {
    expect(
      Patron.createFromFbs({
        authenticateStatus: "VALID",
        patron: {
          patronId: 123,
          name: "Test User",
          preferredPickupBranch: "DK-710117",
          emailAddress: null,
          phoneNumber: null,
          receiveSms: null,
        },
      })
    ).toEqual({
      id: 123,
      name: "Test User",
      isLocked: false,
      isBlocked: false,
      pickupBranchId: "DK-710117",
      emailAddress: undefined,
      phoneNumber: undefined,
      receiveSms: undefined,
    })
  })

  it("throws on a non-object response", () => {
    expect(() => Patron.createFromFbs(null)).toThrow()
    expect(() => Patron.createFromFbs("VALID")).toThrow()
    expect(() => Patron.createFromFbs(42)).toThrow()
  })

  it("throws when patron.name is the wrong type", () => {
    expect(() =>
      Patron.createFromFbs({
        authenticateStatus: "VALID",
        patron: { ...fullPatronBody.patron, name: 42 },
      })
    ).toThrow()
  })
})

describe("fbsPatronUpdate", () => {
  const fbsPatron = {
    authenticateStatus: "VALID",
    patron: {
      patronId: 123,
      preferredPickupBranch: "DK-761500",
      emailAddress: "user@example.com",
      receiveEmail: true,
      phoneNumber: "+4512345678",
      receiveSms: false,
      receivePostalMail: true,
      guardianVisibility: true,
      notificationProtocols: ["EMAIL"],
    },
  }

  it("keeps every setting FBS sent and derives the V6 lists from them", () => {
    expect(fbsPatronUpdate(fbsPatron, {})).toEqual({
      patron: {
        ...fbsPatron.patron,
        emailAddresses: [{ emailAddress: "user@example.com", receiveNotification: true }],
        phoneNumbers: [{ phoneNumber: "+4512345678", receiveNotification: false }],
        guardianVisibility: false,
      },
    })
  })

  it("applies the changes, the pickup branch under FBS's name", () => {
    expect(
      fbsPatronUpdate(fbsPatron, {
        pickupBranchId: "DK-710100",
        receiveSms: true,
        preferredLanguage: "en",
      }).patron
    ).toMatchObject({
      preferredPickupBranch: "DK-710100",
      preferredLanguage: "en",
      phoneNumbers: [{ phoneNumber: "+4512345678", receiveNotification: true }],
    })
  })

  it("ignores a change given as undefined rather than clearing the setting", () => {
    expect(fbsPatronUpdate(fbsPatron, { emailAddress: undefined }).patron?.emailAddresses).toEqual([
      { emailAddress: "user@example.com", receiveNotification: true },
    ])
  })

  it("sends empty lists when the patron has no email or phone", () => {
    const patron = { patronId: 1, preferredPickupBranch: "DK-761500" }
    expect(fbsPatronUpdate({ authenticateStatus: "VALID", patron }, {}).patron).toMatchObject({
      emailAddresses: [],
      phoneNumbers: [],
      receivePostalMail: false,
    })
  })

  it("throws when FBS sent no patron", () => {
    expect(() => fbsPatronUpdate({ authenticateStatus: "INVALID" }, {})).toThrow()
  })
})
