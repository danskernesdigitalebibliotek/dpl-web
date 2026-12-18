import { createStore } from "@xstate/store"

import type { CompensationModalProps } from "@/components/shared/compensationModal/CompensationModal"
import type { DigitalLoansModalProps } from "@/components/shared/digitalLoansModal/DigitalLoansModal"
import type { EditionsSelectModalProps } from "@/components/shared/editionsSelectModal/EditionsSelectModal"
import type { FavoriteLoginModalProps } from "@/components/shared/favoriteLoginModal/FavoriteLoginModal"
import type { FavoritesModalProps } from "@/components/shared/favoritesModal/FavoritesModal"
import type { FeesModalProps } from "@/components/shared/feesModal/FeesModal"
import type { LoanDetailsModalProps } from "@/components/shared/loanDetailsModal/LoanDetailsModal"
import type { PhysicalLoansModalProps } from "@/components/shared/physicalLoansModal/PhysicalLoansModal"
import type { PlayerModalProps } from "@/components/shared/playerModal/playerModal"
import type { PlayerPreviewModalProps } from "@/components/shared/playerPreviewModal/playerPreviewModal"
import type { ReservationDetailsModalProps } from "@/components/shared/reservationDetailsModal/ReservationDetailsModal"
import type { ReservationsModalProps } from "@/components/shared/reservationsModal/ReservationsModal"
import type { TModalUrlParams } from "@/lib/helpers/modal-url"

// Props per modal type — `open`/`onClose` are supplied by the DynamicModal
// host. The rule: modals open through this store; rich data props for
// in-page modals, `{wid, pid}` for the login-flow modals that must also be
// openable from the URL inbox after a redirect (they fetch internally).
export type TModalRegistry = {
  PlayerModal: PlayerModalProps
  PlayerPreviewModal: PlayerPreviewModalProps
  CompensationModal: CompensationModalProps
  DigitalLoansModal: DigitalLoansModalProps
  EditionsSelectModal: EditionsSelectModalProps
  FavoriteLoginModal: FavoriteLoginModalProps
  FavoritesModal: FavoritesModalProps
  FeesModal: FeesModalProps
  LoanDetailsModal: LoanDetailsModalProps
  PhysicalLoansModal: PhysicalLoansModalProps
  ReservationsModal: ReservationsModalProps
  ReservationDetailsModal: ReservationDetailsModalProps
} & TModalUrlParams

export type TModalStoreType = keyof TModalRegistry

type TContext = {
  open: boolean
  modalType: TModalStoreType | null
  props: TModalRegistry[TModalStoreType] | null
  // Counts openings. Modals capture their props on mount, and the host keeps
  // them mounted through the exit animation, so the host keys on this to give
  // each opening a fresh component.
  openId: number
}

const modalStore = createStore({
  // Initial context
  context: {
    open: false,
    modalType: null,
    props: null,
    openId: 0,
  } as TContext,
  // Transitions
  on: {
    openModal: (
      context,
      event: { modalType: TModalStoreType; props: TModalRegistry[TModalStoreType] }
    ) => ({
      ...context,
      open: true,
      modalType: event.modalType,
      props: event.props,
      openId: context.openId + 1,
    }),
    // Keeps modalType/props so the host can play the exit animation before
    // clearing the content.
    closeModal: context => ({
      ...context,
      open: false,
    }),
  },
})

// Typed wrapper so call sites get per-modal prop checking.
export const openModal = <T extends TModalStoreType>(modalType: T, props: TModalRegistry[T]) =>
  modalStore.trigger.openModal({ modalType, props })

export const closeModal = () => modalStore.trigger.closeModal()

export { modalStore }
