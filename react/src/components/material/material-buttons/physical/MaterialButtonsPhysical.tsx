import React from "react";
import {
  type WorkRecord,
  usePatron,
  useRecordsAvailability
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { getFaustIds } from "../../../../core/utils/helpers/record";
import { ButtonSize } from "../../../../core/utils/types/button";
import UseReservableManifestations from "../../../../core/utils/UseReservableManifestations";
import MaterialButtonUserBlocked from "../generic/MaterialButtonUserBlocked";
import MaterialButtonReservePhysical from "./MaterialButtonPhysical";
import MaterialButtonLoading from "../generic/MaterialButtonLoading";
import MaterialButtonDisabled from "../generic/MaterialButtonDisabled";
import { useText } from "../../../../core/utils/text";
import { useExcludedBranches } from "../../../../core/utils/helpers/excluded-branches";
import { getMaterialTypeOfRecords } from "../../helper";

export interface MaterialButtonsPhysicalProps {
  isSpecificManifestation?: boolean;
  records: readonly WorkRecord[];
  size?: ButtonSize;
  dataCy?: string;
  isEditionPicker?: boolean;
}

const MaterialButtonsPhysical: React.FC<MaterialButtonsPhysicalProps> = ({
  isSpecificManifestation,
  records,
  size,
  dataCy = "material-buttons-physical",
  isEditionPicker = false
}) => {
  const t = useText();
  const faustIds = getFaustIds(records);
  const pids = records.map(({ pid }) => pid);
  // We extract loading of Availability here, as it isn't possible within
  // UseReservableManifestations. Both read the same query, so we can
  // determine if the request inside UseReservableManifestations is loading
  // this way.
  const { isLoading: isLoadingAvailability } = useRecordsAvailability(
    faustIds,
    useExcludedBranches("availability")
  );
  const { reservableManifestations } = UseReservableManifestations({
    records
  });
  const { data: patron, isLoading } = usePatron();
  const isUserBlocked = patron?.isBlocked ?? false;

  if (isLoading || isLoadingAvailability) {
    return <MaterialButtonLoading classNames="reserve-button" />;
  }

  if (!reservableManifestations || reservableManifestations.length < 1) {
    return (
      <MaterialButtonDisabled
        size={size}
        label={t("cantReserveText")}
        classNames="reserve-button"
      />
    );
  }

  if (isUserBlocked) {
    return <MaterialButtonUserBlocked size={size} dataCy={dataCy} />;
  }

  // Anonymous users get the reservation button too. There is no way to see if
  // they are blocked, so the button redirects them to the login page instead.
  return (
    <MaterialButtonReservePhysical
      dataCy={dataCy}
      manifestationMaterialType={getMaterialTypeOfRecords(records)}
      size={size}
      isSpecificManifestation={isSpecificManifestation}
      pids={pids}
      isEditionPicker={isEditionPicker}
    />
  );
};

export default MaterialButtonsPhysical;
