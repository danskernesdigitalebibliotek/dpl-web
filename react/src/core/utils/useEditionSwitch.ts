import { type WorkRecord } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { useModalButtonHandler } from "./modal";
import { useModalIdsToCloseForReservation } from "./useModalIdsToCloseForReservation";
import { useUrls } from "./url";
import { reservationModalId } from "../../apps/material/helper";
import { onlineInternalModalIdForRecord } from "../../components/reservation/online-internal-modal-id";
import {
  getDigitalLoanableRecord,
  getFaustIds,
  isPhysical as hasPhysicalAccess
} from "./helpers/record";

/**
 * Custom hook that creates a handler for edition switch modal reservation logic.
 * Determines the appropriate reservation modal to open based on the
 * manifestation's access type (physical vs digital).
 */
export const useEditionSwitch = (
  selectedRecords: readonly WorkRecord[] | null
) => {
  const { openGuarded } = useModalButtonHandler();
  const modalsToClose = useModalIdsToCloseForReservation();
  const u = useUrls();
  const authUrl = u("authUrl");

  const handleReserveFirstAvailable = () => {
    if (!selectedRecords?.length) return;

    const faustIds = getFaustIds(selectedRecords);

    const isPhysical = hasPhysicalAccess(selectedRecords);

    if (isPhysical) {
      openGuarded({
        authUrl,
        modalId: reservationModalId(faustIds),
        options: { modalsToClose }
      });
      return;
    }

    // Only a record we can lend has a loan modal to open.
    const loanableRecord = getDigitalLoanableRecord(selectedRecords);
    if (!loanableRecord) return;

    openGuarded({
      authUrl,
      modalId: onlineInternalModalIdForRecord(loanableRecord),
      options: { modalsToClose }
    });
  };

  return { handleReserveFirstAvailable };
};
