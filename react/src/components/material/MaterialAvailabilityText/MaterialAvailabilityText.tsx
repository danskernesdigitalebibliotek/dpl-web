import * as React from "react";
import { getStockAndReservationCounts } from "../../../core/utils/helpers/physical-reservation";
import { PreparedMaterialAction } from "../../../core/utils/helpers/prepared-material-action";
import { useText } from "../../../core/utils/text";
import StockAndReservationInfo from "../StockAndReservationInfo";
import MaterialAvailabilityTextParagraph from "./generic/MaterialAvailabilityTextParagraph";
import MaterialAvailabilityTextOnline from "./online/MaterialAvailabilityTextOnline";

type MaterialAvailabilityTextProps = {
  action: PreparedMaterialAction;
};

/**
 * The line under the header buttons that says how much of the material the
 * library has. Only digital loans and physical reservations have one - and
 * not a periodical, which is reserved by issue, so the totals say nothing.
 */
const MaterialAvailabilityText: React.FC<MaterialAvailabilityTextProps> = ({
  action
}) => {
  const t = useText();

  if (action.kind === "loan-digital") {
    // Text and buttons ask about the same manifestation and share one request.
    return (
      <MaterialAvailabilityTextOnline
        loanableManifestation={action.loanableManifestation}
      />
    );
  }

  if (action.kind !== "reserve-physical" || action.issues !== "none") {
    return null;
  }

  const { reservation } = action;

  if (reservation.kind === "interlibrary") {
    return (
      <MaterialAvailabilityTextParagraph>
        {t("reservableFromAnotherLibraryText")}
      </MaterialAvailabilityTextParagraph>
    );
  }

  if (
    reservation.kind !== "local" ||
    reservation.holdings.status !== "loaded"
  ) {
    return null;
  }

  const { stockCount, reservationCount } = getStockAndReservationCounts(
    reservation.holdings.data
  );

  return (
    <MaterialAvailabilityTextParagraph>
      <StockAndReservationInfo
        stockCount={stockCount}
        reservationCount={reservationCount}
      />
    </MaterialAvailabilityTextParagraph>
  );
};

export default MaterialAvailabilityText;
