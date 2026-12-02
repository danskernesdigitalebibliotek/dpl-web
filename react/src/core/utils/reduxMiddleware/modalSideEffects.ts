import { isAnyOf, Middleware } from "@reduxjs/toolkit";
import {
  closeAllModals,
  closeLastModal,
  closeModal,
  ModalState,
  openModal
} from "../../modal.slice";
import {
  getCurrentLocation,
  prettifyQueryColons,
  removeQueryParametersFromUrl,
  setQueryParametersInUrl
} from "../helpers/url";

type StateWithModals = { modal: ModalState };

// The elements that had focus when a modal was opened, the newest last.
const focusedBeforeModals: HTMLElement[] = [];

const rememberFocusedElement = () => {
  const { activeElement } = document;

  // The body has focus when a modal is opened from the URL.
  if (
    activeElement instanceof HTMLElement &&
    activeElement.tagName !== "BODY"
  ) {
    focusedBeforeModals.push(activeElement);
  }
};

const returnFocus = () => {
  focusedBeforeModals.pop()?.focus();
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

const isClosingAction = isAnyOf(closeModal, closeLastModal, closeAllModals);

/**
 * Keeps the page in step with the open modals: the address bar names them,
 * the background does not scroll behind them, and focus returns to where it
 * was when they close.
 */
const modalSideEffects: Middleware<object, StateWithModals> =
  ({ getState }) =>
  (next) =>
  (action) => {
    const modalIdsBefore = getState().modal.modalIds;
    const result = next(action);
    const modalIdsAfter = getState().modal.modalIds;

    if (openModal.match(action)) {
      document.body.style.overflow = "hidden";
      if (modalIdsAfter.length > modalIdsBefore.length) {
        addModalsToUrl(modalIdsAfter);
      }
      rememberFocusedElement();
    }

    if (isClosingAction(action)) {
      const closedAModal = modalIdsAfter.length < modalIdsBefore.length;

      if (closedAModal || closeAllModals.match(action)) {
        showNewestModalInUrl(modalIdsAfter);
        returnFocus();
      }
      if (modalIdsAfter.length === 0 || closeLastModal.match(action)) {
        document.body.style.overflow = "";
      }
    }

    return result;
  };

export default modalSideEffects;
