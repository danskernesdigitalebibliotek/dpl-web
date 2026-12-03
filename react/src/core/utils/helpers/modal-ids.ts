import { getAllFaustIds, inStableOrder } from "./general";
import { MaterialAction, MaterialActionOf } from "./material-action";
import { constructModalId } from "./modal-helpers";

type ActionWithModal = MaterialActionOf<
  | "reserve-physical"
  | "loan-digital"
  | "order-digital-article"
  | "read-retriever-article"
>;

/**
 * The id of the modal that carries an action out, or null for an action that
 * needs none. Buttons open this id and the modals are rendered under it, so
 * the two always agree.
 */
export function getModalIdOfAction(action: ActionWithModal): string;
export function getModalIdOfAction(action: MaterialAction): string | null;
export function getModalIdOfAction(action: MaterialAction): string | null {
  switch (action.kind) {
    case "reserve-physical":
      return constructModalId(
        "reservation-modal",
        inStableOrder(action.faustIds)
      );
    // Keyed on the one edition the loan is for, so an opener that covers
    // several editions and the modal rendered for a single one agree.
    case "loan-digital":
      return constructModalId(
        "online-internal-modal",
        getAllFaustIds([action.loanableManifestation.manifestation])
      );
    case "order-digital-article":
      return constructModalId("digital-modal", [action.manifestation.pid]);
    case "read-retriever-article":
      return constructModalId("retriever-modal", [action.manifestation.pid]);
    case "open-external-link":
    case "unavailable":
      return null;
  }
}

export const getFindOnShelfModalId = (
  action: MaterialActionOf<"reserve-physical">
) => constructModalId("find-on-shelf-modal", inStableOrder(action.faustIds));

/** The ids of every modal the buttons of an action can open. */
export const getModalIdsOfAction = (action: MaterialAction): string[] => {
  const modalId = getModalIdOfAction(action);

  if (action.kind === "reserve-physical") {
    return [getModalIdOfAction(action), getFindOnShelfModalId(action)];
  }

  return modalId ? [modalId] : [];
};

export const editionSwitchModalId = () => "edition-switch-modal";
