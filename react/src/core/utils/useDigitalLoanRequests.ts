import { useQueryClient } from "@tanstack/react-query";
import {
  digitalLoanQuotasQueryKey,
  isRequestGranted,
  usePatron,
  useDigitalAcceptOffer,
  useDigitalCreateLoan,
  useDigitalCreateReservation,
  useServiceLayerConfig,
  type DigitalRequestResult
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import {
  getGetV1LoanstatusIdentifierQueryKey,
  getGetV1UserLoansQueryKey,
  getGetV1UserReservationsQueryKey
} from "../publizon/publizon";
import useLoanReservationTracking from "../statistics/useLoanReservationTracking";
import {
  awaitReadBack,
  digitalReadBackKeys
} from "./helpers/digital-loan-read-back";
import { getBiblioDueDate } from "./helpers/date";
import {
  loanWasCreated,
  publizonReservationContact
} from "./helpers/digital-loan-request";
import { LoanRequestOutcome, LoanRequester } from "./types/loan-requester";
import { PublizonIdentifier, WorkId } from "./types/ids";

type DigitalLoanRequestsType = {
  workId: WorkId;
  /** The material on screen, which a redeemed offer is read back for. */
  identifier: PublizonIdentifier;
};

const failed = (result?: DigitalRequestResult): LoanRequestOutcome => ({
  status: "error",
  publizonErrorCode: result?.failed ? result.code : null
});

// Publizon refuses with a code; Biblio answers a refusal with a decision.
const reservationWasGranted = (result: DigitalRequestResult) =>
  !result.failed && isRequestGranted(result.status);

/**
 * Borrowing, reserving and redeeming with the library's provider. Tracking and
 * read-back sit on the mutations, as the callers' callbacks are skipped if the
 * modal closes first.
 */
const useDigitalLoanRequests = ({
  workId,
  identifier
}: DigitalLoanRequestsType): LoanRequester => {
  const queryClient = useQueryClient();
  const { trackLoan, trackReservation } = useLoanReservationTracking(workId);
  const { data: patron } = usePatron();
  const isPublizon =
    useServiceLayerConfig().getDigitalProvider?.() === "publizon";

  const readBack = (changedMaterialId: string | null) => {
    // Not shown on the receipt, so not awaited.
    queryClient.invalidateQueries({ queryKey: digitalLoanQuotasQueryKey() });
    // Other apps on the page - the menu's loan count through useLoans, say -
    // still read Publizon's lists through the v1 client, so their keys are
    // refreshed too. Not awaited: this page no longer reads them.
    [
      getGetV1UserLoansQueryKey(),
      getGetV1UserReservationsQueryKey(),
      ...(changedMaterialId
        ? [getGetV1LoanstatusIdentifierQueryKey(changedMaterialId)]
        : [])
    ].forEach((queryKey) => queryClient.invalidateQueries({ queryKey }));

    return awaitReadBack(queryClient, digitalReadBackKeys(changedMaterialId));
  };

  const { mutate: createLoan, isPending: isLoaning } = useDigitalCreateLoan({
    onSuccess: (result, requestedMaterialId) => {
      // Refused, or accepted but not acted on: nothing to track or refetch.
      if (result.failed || !loanWasCreated(result)) return undefined;
      trackLoan();
      return readBack(requestedMaterialId);
    }
  });

  const { mutate: createReservation, isPending: isReserving } =
    useDigitalCreateReservation({
      onSuccess: (result, request) => {
        if (!reservationWasGranted(result)) return undefined;
        trackReservation();
        return readBack(
          typeof request === "string" ? request : request.materialId
        );
      }
    });

  const { mutate: claimOffer, isPending: isAcceptingOffer } =
    useDigitalAcceptOffer({
      onSuccess: (result) => {
        if (!result.success) return undefined;
        trackLoan();
        // Keyed by the offer, so the material is the one on screen.
        return readBack(identifier);
      }
    });

  return {
    loan: (id, report) =>
      createLoan(id, {
        onSuccess: (result) =>
          report(
            !result.failed && loanWasCreated(result)
              ? {
                  status: "success",
                  // Publizon's expiry is shown as it comes; Biblio's is the
                  // moment the loan ends, shown as the day it is due.
                  expirationDate:
                    result.loan.provider === "biblio"
                      ? getBiblioDueDate(result.loan.endDate)
                      : result.loan.endDate || null
                }
              : failed(result)
          ),
        onError: () => report(failed())
      }),

    reserve: (id, report) => {
      // Publizon needs the patron's contact to notify with; until the patron
      // has loaded the press does nothing, as it always has.
      if (isPublizon && !patron) return;
      createReservation(
        // Publizon notifies the patron through the contact and refuses to go
        // on without it; Biblio derives the patron from the token.
        {
          materialId: id,
          contact: patron ? publizonReservationContact(patron) : undefined
        },
        {
          onSuccess: (result) =>
            report(
              reservationWasGranted(result)
                ? { status: "success", expirationDate: null }
                : failed(result)
            ),
          onError: () => report(failed())
        }
      );
    },

    acceptOffer: (offerId, report) =>
      claimOffer(offerId, {
        onSuccess: (result) =>
          report(
            result.success
              ? { status: "success", expirationDate: null }
              : failed()
          ),
        onError: () => report(failed())
      }),

    isPending: isLoaning || isReserving || isAcceptingOffer
  };
};

export default useDigitalLoanRequests;
