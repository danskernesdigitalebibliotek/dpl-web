import { describe, expect, it } from "vitest"

import { RESERVATION_FAILURE_REASONS } from "../../types"
import { CreateReservationResult } from "./create-reservation-result"

const successBody = {
  success: true,
  reservationResults: [
    {
      recordId: "12345678",
      result: "reserved",
      reservationDetails: {
        recordId: "12345678",
        reservationId: 987654,
        pickupBranch: "DK-761500",
        numberInQueue: 3,
        dateOfReservation: "2026-06-10",
        expiryDate: "2026-12-10",
        reservationType: "normal",
        state: "reserved",
        transactionId: "tx-1",
      },
    },
  ],
}

describe("CreateReservationResult.createFromFbsAddReservations", () => {
  it("maps a successful reservation to status=success with queue position and pickup branch", () => {
    expect(CreateReservationResult.createFromFbsAddReservations(successBody)).toEqual({
      status: "success",
      recordId: "12345678",
      reservationId: 987654,
      pickupBranchId: "DK-761500",
      numberInQueue: 3,
    })
  })

  it("leaves numberInQueue undefined when the response omits it", () => {
    const body = {
      ...successBody,
      reservationResults: [
        {
          ...successBody.reservationResults[0],
          reservationDetails: {
            ...successBody.reservationResults[0].reservationDetails,
            numberInQueue: undefined,
          },
        },
      ],
    }

    expect(CreateReservationResult.createFromFbsAddReservations(body)).toMatchObject({
      status: "success",
      numberInQueue: undefined,
    })
  })

  it("returns status=failed when success is false", () => {
    expect(
      CreateReservationResult.createFromFbsAddReservations({
        success: false,
        reservationResults: [{ recordId: "12345678", result: "patron_is_blocked" }],
      })
    ).toEqual({
      status: "failed",
      recordId: "12345678",
      reason: "patron_is_blocked",
    })
  })

  it.each(RESERVATION_FAILURE_REASONS.filter(r => r !== "unknown"))(
    "maps documented failure code %s to itself",
    code => {
      expect(
        CreateReservationResult.createFromFbsAddReservations({
          success: false,
          reservationResults: [{ recordId: "12345678", result: code }],
        })
      ).toEqual({ status: "failed", recordId: "12345678", reason: code })
    }
  )

  it("normalises mixed-case codes from FBS to the canonical lowercase form", () => {
    // The spec lists "material_Discarded" with capital D — guard against it.
    expect(
      CreateReservationResult.createFromFbsAddReservations({
        success: false,
        reservationResults: [{ recordId: "12345678", result: "material_Discarded" }],
      })
    ).toEqual({ status: "failed", recordId: "12345678", reason: "material_discarded" })
  })

  it("coerces undocumented failure codes to reason=unknown", () => {
    expect(
      CreateReservationResult.createFromFbsAddReservations({
        success: false,
        reservationResults: [{ recordId: "12345678", result: "some_new_code_added_later" }],
      })
    ).toEqual({ status: "failed", recordId: "12345678", reason: "unknown" })
  })

  it("handles a real FBS failure body where reservationDetails is null", () => {
    expect(
      CreateReservationResult.createFromFbsAddReservations({
        success: false,
        reservationResults: [
          {
            periodical: null,
            recordId: "61636935",
            reservationDetails: null,
            result: "already_reserved",
          },
        ],
      })
    ).toEqual({
      status: "failed",
      recordId: "61636935",
      reason: "already_reserved",
    })
  })

  it("returns status=failed when success is true but reservationDetails is missing", () => {
    expect(
      CreateReservationResult.createFromFbsAddReservations({
        success: true,
        reservationResults: [{ recordId: "12345678", result: "already_reserved" }],
      })
    ).toEqual({
      status: "failed",
      recordId: "12345678",
      reason: "already_reserved",
    })
  })

  it("coerces unparsable garbage reason via the unknown bucket", () => {
    expect(
      CreateReservationResult.createFromFbsAddReservations({
        success: true,
        reservationResults: [{ recordId: "12345678", result: "" }],
      })
    ).toEqual({ status: "failed", recordId: "12345678", reason: "unknown" })
  })

  it("succeeds from the first result with reservation details", () => {
    expect(
      CreateReservationResult.createFromFbsAddReservations({
        success: true,
        reservationResults: [
          { recordId: "11111111", result: "not_reservable", reservationDetails: null },
          successBody.reservationResults[0],
        ],
      })
    ).toMatchObject({ status: "success", recordId: "12345678", reservationId: 987654 })
  })

  it("fails as already_reserved when any record of the batch is already reserved", () => {
    expect(
      CreateReservationResult.createFromFbsAddReservations({
        success: false,
        reservationResults: [
          { recordId: "11111111", result: "not_reservable" },
          { recordId: "22222222", result: "already_reserved" },
        ],
      })
    ).toEqual({ status: "failed", recordId: "22222222", reason: "already_reserved" })
  })

  it("fails with the first result's reason otherwise", () => {
    expect(
      CreateReservationResult.createFromFbsAddReservations({
        success: false,
        reservationResults: [
          { recordId: "11111111", result: "not_reservable" },
          { recordId: "22222222", result: "material_lost" },
        ],
      })
    ).toEqual({ status: "failed", recordId: "11111111", reason: "not_reservable" })
  })

  it("throws when reservationResults is empty", () => {
    expect(() =>
      CreateReservationResult.createFromFbsAddReservations({
        success: true,
        reservationResults: [],
      })
    ).toThrow()
  })

  it("throws when the response shape fails validation", () => {
    expect(() => CreateReservationResult.createFromFbsAddReservations({})).toThrow()
    expect(() => CreateReservationResult.createFromFbsAddReservations(null)).toThrow()
    expect(() =>
      CreateReservationResult.createFromFbsAddReservations({
        success: "yes",
        reservationResults: [],
      })
    ).toThrow()
  })

  it("ignores additional fields on the reservation details", () => {
    const body = {
      success: true,
      reservationResults: [
        {
          recordId: "12345678",
          result: "reserved",
          extraField: "ignored",
          reservationDetails: {
            reservationId: 1,
            pickupBranch: "DK-761500",
            numberInQueue: 0,
            pickupDeadline: "2026-06-20",
            pickupNumber: "42",
            state: "readyForPickup",
            transactionId: "tx-2",
          },
        },
      ],
    }

    expect(CreateReservationResult.createFromFbsAddReservations(body)).toMatchObject({
      status: "success",
      reservationId: 1,
      pickupBranchId: "DK-761500",
      numberInQueue: 0,
    })
  })
})
