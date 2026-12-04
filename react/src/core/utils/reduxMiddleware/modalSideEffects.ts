import { isAnyOf, Middleware } from "@reduxjs/toolkit";
import {
  closeAllModals,
  closeLastModal,
  closeModal,
  closeModals,
  ModalState,
  openModal,
  selectOpenModalIds
} from "../../modal.slice";
import {
  getCurrentLocation,
  prettifyQueryColons,
  removeQueryParametersFromUrl,
  setQueryParametersInUrl
} from "../helpers/url";

// What had focus when each open modal was opened, the newest last. Null when
// nothing worth returning to had focus, e.g. for a modal opened from the URL.
const focusedBeforeModals: (HTMLElement | null)[] = [];

const rememberFocusedElement = () => {
  const { activeElement } = document;
  const hadFocus =
    activeElement instanceof HTMLElement && activeElement.tagName !== "BODY";

  focusedBeforeModals.push(hadFocus ? activeElement : null);
};

// Forgets what had focus before the modals that closed. When the newest
// modal was among them, focus goes back to where it was before the oldest.
const returnFocus = (modalIdsBefore: string[], modalIdsAfter: string[]) => {
  const isStillOpen = (modalId: string) => modalIdsAfter.includes(modalId);
  const focusedBeforeClosedModals = focusedBeforeModals.filter(
    (element, index) => !isStillOpen(modalIdsBefore[index])
  );
  const focusedBeforeOpenModals = focusedBeforeModals.filter((element, index) =>
    isStillOpen(modalIdsBefore[index])
  );
  const newestModalId = modalIdsBefore[modalIdsBefore.length - 1];

  focusedBeforeModals.splice(
    0,
    focusedBeforeModals.length,
    ...focusedBeforeOpenModals
  );

  if (!isStillOpen(newestModalId)) {
    const elementToFocus = focusedBeforeClosedModals.find(
      (element) => element !== null
    );

    elementToFocus?.focus();
  }
};

const addModalsToUrl = (modalIds: string[]) => {
  const currentUrl = new URL(getCurrentLocation());
  const modalIdsInUrl = currentUrl.searchParams.getAll("modal");
  const missingModalIds = modalIds.filter(
    (modalId) => !modalIdsInUrl.includes(modalId)
  );

  missingModalIds.forEach((modalId) =>
    currentUrl.searchParams.append("modal", modalId)
  );
  window.history.pushState("", "", prettifyQueryColons(currentUrl));
};

// Leaves the newest open modal in the URL, or none.
const showNewestModalInUrl = (modalIds: string[]) => {
  const newestModalId = modalIds[modalIds.length - 1];

  if (newestModalId) {
    setQueryParametersInUrl({ modal: newestModalId });
  } else {
    removeQueryParametersFromUrl("modal");
  }
};

const isClosingAction = isAnyOf(
  closeModal,
  closeModals,
  closeLastModal,
  closeAllModals
);

/**
 * Keeps the page in step with the open modals: the address bar names them,
 * the background does not scroll behind them, and focus returns to where it
 * was when they close.
 */
const modalSideEffects: Middleware<object, { modal: ModalState }> =
  ({ getState }) =>
  (next) =>
  (action) => {
    const modalIdsBefore = selectOpenModalIds(getState());
    const result = next(action);
    const modalIdsAfter = selectOpenModalIds(getState());

    if (openModal.match(action)) {
      document.body.style.overflow = "hidden";
      if (modalIdsAfter.length > modalIdsBefore.length) {
        addModalsToUrl(modalIdsAfter);
        rememberFocusedElement();
      }
    }

    if (isClosingAction(action)) {
      const closedModalCount = modalIdsBefore.length - modalIdsAfter.length;

      if (closedModalCount > 0 || closeAllModals.match(action)) {
        showNewestModalInUrl(modalIdsAfter);
      }
      if (closedModalCount > 0) {
        returnFocus(modalIdsBefore, modalIdsAfter);
      }
      if (modalIdsAfter.length === 0 || closeLastModal.match(action)) {
        document.body.style.overflow = "";
      }
    }

    return result;
  };

export default modalSideEffects;
