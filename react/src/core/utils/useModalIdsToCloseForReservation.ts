import { useSelector } from "react-redux";
import { reservationModalIdPrefix } from "./helpers/modal-ids";
import { ModalIdsProps } from "./modal";

/** The reservation modals that are open right now. */
export const useModalIdsToCloseForReservation = () => {
  const { modalIds } = useSelector((s: ModalIdsProps) => s.modal);

  return modalIds.filter((id) => id.startsWith(`${reservationModalIdPrefix}-`));
};
