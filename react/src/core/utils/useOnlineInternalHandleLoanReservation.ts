import { useUrls } from "./url";
import { useModalButtonHandler } from "./modal";
import { ApiResult } from "../publizon/model";
import { WorkId } from "./types/ids";
import useBiblioAdapter from "./useBiblioAdapter";
import useDigitalLoanRequests from "./useDigitalLoanRequests";
import usePublizonLoanRequests from "./usePublizonLoanRequests";
import invalidSwitchCase from "./helpers/invalid-switch-case";
import { LoanRequestOutcome } from "./types/loan-requester";
import {
  LoanableMaterial,
  resolveLoanReservationRequest
} from "./helpers/digital-loan-request";

/** How an attempt to loan or reserve a digital material ended. */
export type DigitalLoanOutcome =
  | { kind: "loaned"; expirationDateUtc: string | null }
  | { kind: "reserved" }
  | { kind: "failed"; error: ApiResult | null };

/**
 * What a press on the loan or reserve button does.
 *
 * - `opens-confirmation`: the material page's button, which only opens the
 *   modal where the patron confirms.
 * - `confirms`: the button inside that modal, which makes the request and
 *   tells how it ended. Nothing is told while it runs.
 */
export type DigitalLoanButtonMode =
  | { kind: "opens-confirmation"; modalId: string; replacesOpenModals: boolean }
  | { kind: "confirms"; onOutcome: (outcome: DigitalLoanOutcome) => void };

type useOnlineInternalHandleLoanReservationType = {
  mode: DigitalLoanButtonMode;
  material: LoanableMaterial;
  workId: WorkId;
};

/**
 * Turns a press on the loan or reserve button into the right request, and the
 * answer into what the modal shows.
 */
const useOnlineInternalHandleLoanReservation = ({
  mode,
  material,
  workId
}: useOnlineInternalHandleLoanReservationType) => {
  const onOutcome = mode.kind === "confirms" ? mode.onOutcome : undefined;
  const u = useUrls();
  const authUrl = u("authUrl");
  const { openGuarded } = useModalButtonHandler();
  const viaBiblioAdapter = useBiblioAdapter();

  const digital = useDigitalLoanRequests({
    workId,
    identifier: material.identifier
  });
  const publizon = usePublizonLoanRequests({ workId });
  const requester = viaBiblioAdapter ? digital : publizon;

  const reportLoan = ({ status, loanResponse, error }: LoanRequestOutcome) => {
    if (status === "success") {
      // A redeemed offer has no expiration date to show yet.
      onOutcome?.({
        kind: "loaned",
        expirationDateUtc: loanResponse?.expirationDateUtc ?? null
      });
    }
    if (status === "error") {
      onOutcome?.({ kind: "failed", error: error ?? null });
    }
  };

  const reportReservation = ({ status, error }: LoanRequestOutcome) => {
    if (status === "success") {
      onOutcome?.({ kind: "reserved" });
    }
    if (status === "error") {
      onOutcome?.({ kind: "failed", error: error ?? null });
    }
  };

  const handleModalLoanReservation = () => {
    const request = resolveLoanReservationRequest({
      openModal: mode.kind === "opens-confirmation",
      ...material
    });
    if (!request) return;

    switch (request.kind) {
      case "open-modal":
        if (mode.kind === "opens-confirmation") {
          openGuarded({
            authUrl,
            modalId: mode.modalId,
            options: { replaceOpenModals: mode.replacesOpenModals }
          });
        }
        break;
      case "accept-offer":
        requester.acceptOffer?.(request.offerId, reportLoan);
        break;
      case "loan":
        requester.loan(request.identifier, reportLoan);
        break;
      case "reserve":
        requester.reserve(request.identifier, reportReservation);
        break;
      default:
        invalidSwitchCase<void>(request);
    }
  };

  return { handleModalLoanReservation, isSubmitting: requester.isPending };
};

export default useOnlineInternalHandleLoanReservation;
