import { DigitalProvider } from "./digital-provider";
import { ReservationType } from "./reservation-type";

/**
 * What the service layer says about one digital material for the material page
 * to offer it, as `useReaderPlayer` derives it: *acquiring* from the library's
 * provider, *holding* from whoever holds the item. Provider-neutral; anything
 * provider-specific belongs behind this type, not in it.
 */
export type ReaderPlayerState = {
  /** Holding: the user already has this material as a loan. */
  isAlreadyLoaned: boolean;
  /** Holding: the user is queued for this material and can only cancel. */
  isAlreadyReserved: boolean;
  /**
   * Acquiring: the user can get the material right now. Covers being handed an
   * existing reservation as well as a fresh loan - the provider decides what
   * that takes.
   */
  canBeLoaned: boolean;
  /**
   * Acquiring: the material is not available now but the user can join the
   * queue.
   */
  canBeReserved: boolean;
  /**
   * TEMPORARY, acquiring: the provider would have taken a reservation for
   * this material, but reservations are closed right now. `canBeReserved` is
   * false whenever this is true - the two together are what lets the page say
   * why it refuses rather than looking broken.
   *
   * Only Publizon reports it, and only while its queue is frozen for
   * migration. Delete this field once the freeze is lifted - see
   * `usePublizonReservationsClosed`.
   */
  publizonReservationsClosed: boolean;
  /**
   * Holding: the key that opens the loan in the reader/player. Publizon calls
   * it an order id, the service layer a loan id; both serve the same purpose.
   */
  orderId: string | null;
  /**
   * Holding: which reader or player opens `orderId` - the same fact a loan
   * carries as LoanType.digitalProvider. Null when nothing is held.
   */
  holdingProvider: DigitalProvider | null;
  /** Holding: the reservation the user can cancel, when there is one. */
  reservation: ReservationType | null;
  /**
   * Acquiring: the id of a pending grant the user has to claim before the
   * material becomes a loan. Publizon has no such step and always reports null.
   */
  offerId: string | null;
  /**
   * Acquiring: whether an excerpt of the material exists to try, and where it
   * plays. Not an availability question - a reserved-out material still has
   * its sample - and not a question about the user either: it is the one
   * thing a visitor who is not signed in can be offered. Publizon's plays in
   * its player modal, Biblio's on the reader or player page.
   */
  sample: { kind: "none" } | { kind: "in-player-modal" } | { kind: "on-page" };
  /**
   * True while a question that was asked is still unanswered. One that is
   * not asked reports false: not knowing is not the same as loading.
   */
  isLoading: boolean;
};
