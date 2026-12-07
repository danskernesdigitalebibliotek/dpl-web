import { ButtonSize } from "../../../core/utils/types/button";

/**
 * Where on the material page a set of buttons is shown.
 *
 * - `header`: for the selected material type, at the top of the page.
 * - `edition-list`: for one edition, in the list of editions.
 * - `edition-picker`: for one edition, in the modal that swaps the edition of
 *   a reservation that is being made.
 */
export type MaterialButtonsPlacement =
  "header" | "edition-list" | "edition-picker";

type PlacementSettings = {
  size: ButtonSize;
  isForOneEdition: boolean;
  showsFindOnShelf: boolean;
  /** Whether a modal opened from here takes the place of the open ones. */
  replacesOpenModals: boolean;
  /** How the button that reserves from the library's own holdings reads. */
  reserveLabel: "reserve-material-type" | "reserve" | "choose";
  hasSideMargins: boolean;
};

export const placementSettings: Record<
  MaterialButtonsPlacement,
  PlacementSettings
> = {
  header: {
    size: "large",
    isForOneEdition: false,
    showsFindOnShelf: true,
    replacesOpenModals: false,
    reserveLabel: "reserve-material-type",
    hasSideMargins: true
  },
  "edition-list": {
    size: "small",
    isForOneEdition: true,
    showsFindOnShelf: true,
    replacesOpenModals: false,
    reserveLabel: "reserve",
    hasSideMargins: true
  },
  "edition-picker": {
    size: "small",
    isForOneEdition: true,
    showsFindOnShelf: false,
    replacesOpenModals: true,
    reserveLabel: "choose",
    hasSideMargins: false
  }
};
