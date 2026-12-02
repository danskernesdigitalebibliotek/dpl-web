import { getAllFaustIds } from "./general";
import { FaustId, Pid } from "../types/ids";
import { PublizonManifestation } from "./digital-loanable-manifestation";
import { constructModalId } from "./modal-helpers";

export const reservationModalIdPrefix = "reservation-modal";

const inStableOrder = (faustIds: FaustId[]) => [...faustIds].sort();

export const reservationModalId = (faustIds: FaustId[]) =>
  constructModalId(reservationModalIdPrefix, inStableOrder(faustIds));

export const findOnShelfModalId = (faustIds: FaustId[]) =>
  constructModalId("find-on-shelf-modal", inStableOrder(faustIds));

// Keyed on the one edition the loan is for, so an opener that covers several
// editions and the modal rendered for a single one agree on the id.
export const onlineInternalModalId = ({
  manifestation
}: PublizonManifestation) =>
  constructModalId("online-internal-modal", getAllFaustIds([manifestation]));

export const digitalArticleModalId = (pid: Pid) =>
  constructModalId("digital-modal", [pid]);

export const retrieverModalId = (pid: Pid) =>
  constructModalId("retriever-modal", [pid]);

export const editionSwitchModalId = () => "edition-switch-modal";
