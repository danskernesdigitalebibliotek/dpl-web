import { useUrls } from "./url";
import { useModalButtonHandler } from "./modal";
import { RequestStatus } from "./types/request";
import { WorkId } from "./types/ids";
import useDigitalLoanRequests from "./useDigitalLoanRequests";
import invalidSwitchCase from "./helpers/invalid-switch-case";
import { LoanRequestOutcome } from "./types/loan-requester";
import {
  LoanableMaterial,
  resolveLoanReservationRequest
} from "./helpers/digital-loan-request";

type useOnlineInternalHandleLoanReservationType = {
  openModal: boolean;
  /** The confirmation modal the material page's button opens. */
  modalId: string;
  material: LoanableMaterial;
  setReservationStatus?: (status: RequestStatus) => void;
  setLoanExpirationDate?: (expirationDate: string | null) => void;
  setLoanStatus?: (status: RequestStatus) => void;
  setPublizonErrorCode?: (code: number) => void;
  workId: WorkId;
  modalsToClose?: string[];
};

/**
 * Turns a press on the loan or reserve button into the right request, and the
 * answer into what the modal shows.
 */
const useOnlineInternalHandleLoanReservation = ({
  openModal,
  modalId,
  material,
  setReservationStatus,
  setLoanExpirationDate,
  setLoanStatus,
  setPublizonErrorCode,
  workId,
  modalsToClose
}: useOnlineInternalHandleLoanReservationType) => {
  const u = useUrls();
  const authUrl = u("authUrl");
  const { openGuarded } = useModalButtonHandler();
  const requester = useDigitalLoanRequests({
    workId,
    identifier: material.identifier
  });

  const reportError = (outcome: LoanRequestOutcome) => {
    if (outcome.status === "error" && outcome.publizonErrorCode !== null) {
      setPublizonErrorCode?.(outcome.publizonErrorCode);
    }
  };

  const reportLoan = (outcome: LoanRequestOutcome) => {
    reportError(outcome);
    // Set even when null: the success modal reads this, and a redeemed offer
    // has no expiration date to show yet.
    if (outcome.status === "success") {
      setLoanExpirationDate?.(outcome.expirationDate);
    }
    setLoanStatus?.(outcome.status);
  };

  const reportReservation = (outcome: LoanRequestOutcome) => {
    reportError(outcome);
    setReservationStatus?.(outcome.status);
  };

  const handleModalLoanReservation = () => {
    const request = resolveLoanReservationRequest({ openModal, ...material });
    if (!request) return;

    switch (request.kind) {
      case "open-modal":
        openGuarded({ authUrl, modalId, options: { modalsToClose } });
        break;
      case "accept-offer":
        requester.acceptOffer(request.offerId, reportLoan);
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
