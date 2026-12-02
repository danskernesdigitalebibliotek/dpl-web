import { ReaderPlayerState } from "../types/reader-player-state";
import { ReservationType } from "../types/reservation-type";

/**
 * What the main button of a digital material shows.
 *
 * - `reservation-frozen` and `reservations-closed` are TEMPORARY: the Publizon
 *   queue stands still while Biblio migrates it. Delete both once the freeze
 *   is lifted - see usePublizonReservationsClosed.
 * - `acquire` says how the material is acquired, which is what a press does:
 *   a loan when one is possible, else a reservation.
 */
export type DigitalLoanButtonState =
  | { kind: "loading" }
  | { kind: "reservation-frozen" }
  | { kind: "reserved"; reservation: ReservationType }
  | { kind: "loaned"; orderId: string }
  | { kind: "reservations-closed" }
  | { kind: "acquire"; by: "loan" | "reservation" }
  | { kind: "unavailable" };

type DigitalLoanButtonInput = Pick<
  ReaderPlayerState,
  | "isLoading"
  | "isAlreadyLoaned"
  | "isAlreadyReserved"
  | "canBeLoaned"
  | "canBeReserved"
  | "publizonReservationsClosed"
  | "orderId"
  | "reservation"
> & {
  isSubmitting: boolean;
  /** TEMPORARY: false while the queue the reservation lives in is frozen. */
  canCancelReservation: boolean;
};

export const resolveDigitalLoanButtonState = ({
  isLoading,
  isSubmitting,
  isAlreadyLoaned,
  isAlreadyReserved,
  canBeLoaned,
  canBeReserved,
  publizonReservationsClosed,
  orderId,
  reservation,
  canCancelReservation
}: DigitalLoanButtonInput): DigitalLoanButtonState => {
  if (isLoading || isSubmitting) {
    return { kind: "loading" };
  }

  if (reservation && !canCancelReservation) {
    return { kind: "reservation-frozen" };
  }

  if (isAlreadyReserved && reservation) {
    return { kind: "reserved", reservation };
  }

  if (isAlreadyLoaned && orderId) {
    return { kind: "loaned", orderId };
  }

  // Answered before acquiring, which offers a not-signed-in visitor the loan
  // so the login guard can take over - that would promise an action this
  // material cannot honour.
  if (publizonReservationsClosed) {
    return { kind: "reservations-closed" };
  }

  if (canBeLoaned) {
    return { kind: "acquire", by: "loan" };
  }

  if (canBeReserved) {
    return { kind: "acquire", by: "reservation" };
  }

  return { kind: "unavailable" };
};
