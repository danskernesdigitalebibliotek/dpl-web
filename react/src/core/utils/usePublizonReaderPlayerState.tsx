import {
  useGetV1LoanstatusIdentifier,
  useGetV1UserLoans,
  useGetV1UserReservations
} from "../publizon/publizon";
import {
  getOrderIdByIdentifier,
  findReservedReservation
} from "../../components/reader-player/helper";
import { getLoanStatus } from "../../components/availability-label/types";
import {
  mapPublizonLoanToLoanType,
  mapPublizonReservationToReservationType
} from "./helpers/list-mapper";
import { isAnonymous } from "./helpers/user";
import { ReaderPlayerState } from "./types/reader-player-state";
import usePublizonReservationsClosed from "./usePublizonReservationsClosed";
import useBiblioAdapter from "./useBiblioAdapter";
import { PublizonIdentifier } from "./types/ids";

/**
 * What Publizon says about a digital material - the Publizon half of the
 * transition, to be deleted with it; see `ReaderPlayerState`.
 *
 * `canAcquire` gates the loan decision. Holdings are only read without the
 * Biblio adapter: PubHub is shut down, so a switched library's old Publizon
 * loans and reservations are no longer looked up.
 */
const usePublizonReaderPlayerState = ({
  identifier,
  canAcquire
}: {
  identifier: PublizonIdentifier;
  /** Whether Publizon may decide that a new loan or reservation is possible. */
  canAcquire: boolean;
}): ReaderPlayerState => {
  const isUserAnonymous = isAnonymous();
  const viaBiblioAdapter = useBiblioAdapter();
  // TEMPORARY: the queue stands still while Biblio migrates it, so Publizon
  // may still decide on a loan but no longer on a reservation.
  const reservationQueueFrozen = usePublizonReservationsClosed();
  // PubHub is shut down: with the Biblio adapter on, Publizon is not asked,
  // not even for loans and reservations from before the switch. An anonymous
  // user has no holdings to look up, and the endpoints need a user token anyway.
  const canReadHoldings = !viaBiblioAdapter && !isUserAnonymous;

  const { data: loansPublizon, isLoading: isLoadingLoans } = useGetV1UserLoans(
    {},
    { query: { enabled: canReadHoldings } }
  );

  const { data: reservationsPublizon, isLoading: isLoadingReservations } =
    useGetV1UserReservations({ query: { enabled: canReadHoldings } });

  const { data: dataLoanStatus, isLoading: isLoadingLoanStatus } =
    useGetV1LoanstatusIdentifier(identifier, {
      query: { enabled: canAcquire }
    });

  const loans = loansPublizon?.loans
    ? mapPublizonLoanToLoanType(loansPublizon.loans)
    : null;
  const reservations = reservationsPublizon?.reservations
    ? mapPublizonReservationToReservationType(reservationsPublizon.reservations)
    : null;

  // The order id IS the loan as far as the reader is concerned: it is what
  // opens it, and every caller checks it alongside isAlreadyLoaned.
  const orderId =
    (loans ? getOrderIdByIdentifier({ loans, identifier }) : null) ?? null;

  const reservation =
    (reservations ? findReservedReservation(identifier, reservations) : null) ??
    null;

  const { redeemable, loanable, reservable } = getLoanStatus(dataLoanStatus);

  // TEMPORARY: the reservation the freeze then either takes away or lets
  // through. Named once so the two answers below cannot drift apart; collapse
  // it back into canBeReserved once the freeze is lifted - see
  // usePublizonReservationsClosed.
  const wouldBeReservable = canAcquire && reservable;

  return {
    isAlreadyLoaned: Boolean(orderId),
    isAlreadyReserved: Boolean(reservation),
    // An anonymous user is offered the loan so the login guard can take over.
    canBeLoaned: canAcquire && (isUserAnonymous || redeemable || loanable),
    canBeReserved: wouldBeReservable && !reservationQueueFrozen,
    publizonReservationsClosed: wouldBeReservable && reservationQueueFrozen,
    orderId,
    reservation,
    // Publizon has no offer to accept - redeeming is folded into canBeLoaned.
    offerId: null,
    // Publizon serves samples for its whole catalogue, so the offer is not
    // conditional on anything the API answers.
    canBeSampled: true,
    // Disabled queries never report loading, so this only counts the
    // questions actually asked.
    isLoading: isLoadingLoanStatus || isLoadingLoans || isLoadingReservations
  };
};

export default usePublizonReaderPlayerState;
