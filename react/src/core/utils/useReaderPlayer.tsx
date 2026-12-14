import {
  isMaterialLoanable,
  isMaterialReservable,
  useDigitalLoanDecision,
  useDigitalMaterialHolding,
  useDigitalReservations,
  useDigitalSample,
  useServiceLayerConfig
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { mapDigitalReservationToReservationType } from "./helpers/digital-reservation-mapper";
import { isAnonymous } from "./helpers/user";
import { ReaderPlayerState } from "./types/reader-player-state";
import usePublizonReservationsClosed from "./usePublizonReservationsClosed";
import { PublizonIdentifier } from "./types/ids";

/**
 * Everything the material page needs to offer one digital material, from the
 * service layer - which asks the library's provider about *acquiring* and
 * every provider the patron may hold something with about *holding*, so a
 * Publizon loan from before the switch keeps its own reader and player.
 *
 * Neither provider has a redeem step the page sees: an offered Biblio
 * reservation is reported as `canBeLoaned`, and
 * useOnlineInternalHandleLoanReservation accepts the offer instead of creating
 * a second loan.
 */
const useReaderPlayer = (identifier: PublizonIdentifier): ReaderPlayerState => {
  const isUserAnonymous = isAnonymous();
  const config = useServiceLayerConfig();
  // TEMPORARY: the queue stands still while Biblio migrates it, so Publizon
  // may still decide on a loan but no longer on a reservation.
  const reservationQueueFrozen =
    usePublizonReservationsClosed() &&
    config.getDigitalProvider?.() === "publizon";

  // Patron-scoped where the provider needs a patron, so the service layer
  // decides which of these a visitor gets answered.
  const { data: loanDecision, isLoading: isLoadingLoanDecision } =
    useDigitalLoanDecision(identifier);

  // Asked by material rather than filtered out of the loan list: only its
  // existence, its id and its provider are used here, and the list waits on
  // the catalogue to describe every loan in it.
  const { data: loan, isLoading: isLoadingLoan } =
    useDigitalMaterialHolding(identifier);

  const { data: reservationsData, isLoading: isLoadingReservations } =
    useDigitalReservations();

  // Answered for a visitor too - the one acquiring question that is.
  const { data: sample } = useDigitalSample(identifier);

  const digitalReservation = reservationsData?.reservations.find(
    (reservation) => reservation.materialId === identifier
  );

  // An offer is waiting to be accepted as a loan; without one the user is
  // still queued and can only cancel.
  const offerId = digitalReservation?.offerId ?? null;
  const queuedReservation =
    digitalReservation && !offerId ? digitalReservation : undefined;

  const status = loanDecision?.status;

  // TEMPORARY: the reservation the freeze then either takes away or lets
  // through. Named once so the two answers below cannot drift apart; collapse
  // it back into canBeReserved once the freeze is lifted - see
  // usePublizonReservationsClosed.
  const wouldBeReservable = status ? isMaterialReservable(status) : false;

  return {
    isAlreadyLoaned: Boolean(loan),
    isAlreadyReserved: Boolean(queuedReservation),
    // An anonymous user is offered the loan so the login guard can take over,
    // and an offer the user already holds is claimed through the same button.
    canBeLoaned:
      isUserAnonymous ||
      Boolean(offerId) ||
      (status ? isMaterialLoanable(status) : false),
    canBeReserved: wouldBeReservable && !reservationQueueFrozen,
    publizonReservationsClosed: wouldBeReservable && reservationQueueFrozen,
    // Biblio's loan id and Publizon's order id play the same role.
    orderId: loan?.id ?? null,
    // The two readers do not recognise each other's keys, so the loan says
    // which one opens it.
    holdingProvider: loan
      ? loan.provider === "biblio"
        ? "serviceLayer"
        : "publizon"
      : null,
    // Mapped rather than passed through so cancelling routes correctly: the
    // mapping is what carries Biblio's own reservation id.
    reservation: queuedReservation
      ? mapDigitalReservationToReservationType(queuedReservation)
      : null,
    offerId,
    sample: sample
      ? { kind: sample.provider === "publizon" ? "in-player-modal" : "on-page" }
      : { kind: "none" },
    // Deliberately not counting the excerpt lookup: `isLoading` holds back
    // the loan and reserve buttons, and a secondary teaser must not delay
    // the primary action. Disabled queries never report loading, so this only
    // counts the questions actually asked.
    isLoading: isLoadingLoanDecision || isLoadingLoan || isLoadingReservations
  };
};

export default useReaderPlayer;
