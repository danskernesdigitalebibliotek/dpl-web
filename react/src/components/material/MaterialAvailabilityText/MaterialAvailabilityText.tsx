import * as React from "react";
import {
  getStockAndReservationCounts,
  PreparedMaterialAction
} from "../../../core/utils/helpers/physical-reservation";
import { useText } from "../../../core/utils/text";
import StockAndReservationInfo from "../StockAndReservationInfo";
import MaterialAvailabilityTextParagraph from "./generic/MaterialAvailabilityTextParagraph";
import MaterialAvailabilityTextOnline from "./online/MaterialAvailabilityTextOnline";

type MaterialAvailabilityTextProps = {
  action: PreparedMaterialAction;
};

/**
 * The line under the header buttons that says how much of the material the
 * library has. Only physical reservations and digital loans have one.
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

  if (action.kind !== "reserve-physical") {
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

  if (reservation.kind === "loading" || !reservation.holdings) {
    return null;
  }

  const { stockCount, reservationCount } = getStockAndReservationCounts(
    reservation.holdings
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
