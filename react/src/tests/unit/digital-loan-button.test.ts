import { describe, expect, it } from "vitest";
import { resolveDigitalLoanButtonState } from "../../core/utils/helpers/digital-loan-button";
import { unknownReaderPlayerState } from "../../core/utils/types/reader-player-state";
import { ReservationType } from "../../core/utils/types/reservation-type";

const reservation = { identifier: "9788711623497" } as ReservationType;

const resolve = (
  overrides: Partial<Parameters<typeof resolveDigitalLoanButtonState>[0]>
) =>
  resolveDigitalLoanButtonState({
    ...unknownReaderPlayerState,
    isSubmitting: false,
    canCancelReservation: true,
    ...overrides
  });

describe("resolveDigitalLoanButtonState", () => {
  it("is loading while the providers answer or a request runs", () => {
    expect(resolve({ isLoading: true })).toEqual({ kind: "loading" });
    expect(resolve({ isSubmitting: true })).toEqual({ kind: "loading" });
  });

  it("offers to cancel a reservation the patron holds", () => {
    expect(resolve({ isAlreadyReserved: true, reservation })).toEqual({
      kind: "reserved",
      reservation
    });
  });

  it("refuses to cancel a reservation while its queue is frozen", () => {
    expect(
      resolve({
        isAlreadyReserved: true,
        reservation,
        canCancelReservation: false
      })
    ).toEqual({ kind: "reservation-frozen" });
  });

  it("opens a loan the patron holds", () => {
    expect(resolve({ isAlreadyLoaned: true, orderId: "42" })).toEqual({
      kind: "loaned",
      orderId: "42"
    });
  });

  it("says reservations are closed before offering to acquire", () => {
    expect(
      resolve({ publizonReservationsClosed: true, canBeLoaned: true })
    ).toEqual({ kind: "reservations-closed" });
  });

  it("acquires by loan when a loan is possible, else by reservation", () => {
    expect(resolve({ canBeLoaned: true, canBeReserved: true })).toEqual({
      kind: "acquire",
      by: "loan"
    });
    expect(resolve({ canBeReserved: true })).toEqual({
      kind: "acquire",
      by: "reservation"
    });
  });

  it("is unavailable when nothing applies", () => {
    expect(resolve({})).toEqual({ kind: "unavailable" });
  });
});
