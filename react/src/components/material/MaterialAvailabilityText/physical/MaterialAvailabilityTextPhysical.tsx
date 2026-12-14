import * as React from "react";
import { useHoldings } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import {
  getTotalHoldings,
  getTotalReservations
} from "../../../../apps/material/holdings";
import { convertPostIdsToFaustIds } from "../../../../core/utils/helpers/general";
import { Pid } from "../../../../core/utils/types/ids";
import StockAndReservationInfo from "../../StockAndReservationInfo";
import MaterialAvailabilityTextParagraph from "../generic/MaterialAvailabilityTextParagraph";
import { useExcludedBranches } from "../../../../core/utils/helpers/excluded-branches";

interface MaterialAvailabilityTextPhysicalProps {
  pids: Pid[];
}

const MaterialAvailabilityTextPhysical: React.FC<
  MaterialAvailabilityTextPhysicalProps
> = ({ pids }) => {
  const faustIds = convertPostIdsToFaustIds(pids);
  const { data, isLoading, isError } = useHoldings(
    faustIds,
    useExcludedBranches("availability")
  );

  if (isLoading || isError || !data) return null;

  const holdings = getTotalHoldings(data);
  const reservations = getTotalReservations(data);

  return (
    <MaterialAvailabilityTextParagraph>
      <StockAndReservationInfo
        stockCount={holdings}
        reservationCount={reservations}
      />
    </MaterialAvailabilityTextParagraph>
  );
};

export default MaterialAvailabilityTextPhysical;
