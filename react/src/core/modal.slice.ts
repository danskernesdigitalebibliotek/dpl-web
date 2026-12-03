import { createSlice } from "@reduxjs/toolkit";

export type ModalId = string;

export type ModalOptions = {
  /** Closes every open modal first, so the new one takes their place. */
  replaceOpenModals?: boolean;
};

interface PayloadProps {
  payload: {
    modalId: ModalId;
  };
}

export interface ModalState {
  modalIds: string[];
}

/**
 * Which modals are open, the newest last. What opening and closing does to
 * the page - the address bar, scrolling and focus - happens in the
 * modalSideEffects middleware.
 */
const modalSlice = createSlice({
  name: "modal",
  initialState: { modalIds: [] } as ModalState,
  reducers: {
    openModal(state: ModalState, action: PayloadProps) {
      const { modalId } = action.payload;

      if (modalId && !state.modalIds.includes(modalId)) {
        state.modalIds.push(modalId);
      }
    },
    closeModal(state: ModalState, action: PayloadProps) {
      // The newest modal is closed, and the requested one if it is another.
      state.modalIds.pop();
      state.modalIds = state.modalIds.filter(
        (modalId) => modalId !== action.payload.modalId
      );
    },
    closeLastModal(state: ModalState) {
      state.modalIds.pop();
    },
    closeAllModals(state: ModalState) {
      state.modalIds = [];
    }
  }
});

export const { openModal, closeModal, closeLastModal, closeAllModals } =
  modalSlice.actions;

export default modalSlice.reducer;
