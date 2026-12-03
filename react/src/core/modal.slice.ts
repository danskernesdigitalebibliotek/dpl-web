import { createSlice } from "@reduxjs/toolkit";

export type ModalId = string;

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
    /** Closes exactly the given modals, wherever they are in the stack. */
    closeModals(
      state: ModalState,
      action: { payload: { modalIds: ModalId[] } }
    ) {
      state.modalIds = state.modalIds.filter(
        (modalId) => !action.payload.modalIds.includes(modalId)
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

/** The ids of the open modals, the newest last. */
export const selectOpenModalIds = (state: { modal: ModalState }) =>
  state.modal.modalIds;

/** Where a modal is among the open ones, the newest last. -1 when closed. */
export const selectModalStackIndex =
  (modalId: ModalId) => (state: { modal: ModalState }) =>
    selectOpenModalIds(state).indexOf(modalId);

export const {
  openModal,
  closeModal,
  closeModals,
  closeLastModal,
  closeAllModals
} = modalSlice.actions;

export default modalSlice.reducer;
