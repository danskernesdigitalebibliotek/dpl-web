import { getAllFaustIds } from "./general";
import { FaustId } from "../types/ids";
import { PublizonManifestation } from "./digital-loanable-manifestation";
import { constructModalId } from "./modal-helpers";

export const reservationModalId = (faustIds: FaustId[]) => {
  return constructModalId("reservation-modal", faustIds.sort());
};

// Keyed on the one edition the loan is for, so an opener that covers several
// editions and the modal rendered for a single one agree on the id.
export const onlineInternalModalId = ({
  manifestation
}: PublizonManifestation) =>
  constructModalId("online-internal-modal", getAllFaustIds([manifestation]));

export const editionSwitchModalId = () => {
  return "edition-switch-modal";
};
