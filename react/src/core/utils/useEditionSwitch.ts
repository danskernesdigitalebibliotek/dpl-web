import { useModalButtonHandler } from "./modal";
import { useModalIdsToCloseForReservation } from "./useModalIdsToCloseForReservation";
import { useUrls } from "./url";
import { MaterialAction } from "./helpers/material-action";
import { onlineInternalModalId, reservationModalId } from "./helpers/modal-ids";

/**
 * Creates the handler behind "reserve the first available edition": it opens
 * the modal that carries out the given action, in place of the reservation
 * modals that are open.
 */
export const useEditionSwitch = (action: MaterialAction) => {
  const { openGuarded } = useModalButtonHandler();
  const modalsToClose = useModalIdsToCloseForReservation();
  const u = useUrls();
  const authUrl = u("authUrl");

  const getModalId = () => {
    switch (action.kind) {
      case "reserve-physical":
        return reservationModalId(action.faustIds);
      case "loan-digital":
        return onlineInternalModalId(action.loanableManifestation);
      default:
        return null;
    }
  };

  const handleReserveFirstAvailable = () => {
    const modalId = getModalId();
    if (!modalId) return;

    openGuarded({ authUrl, modalId, options: { modalsToClose } });
  };

  return { handleReserveFirstAvailable };
};
