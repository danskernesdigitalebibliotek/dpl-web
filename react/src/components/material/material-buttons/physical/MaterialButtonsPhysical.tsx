import React from "react";
import { type WorkRecord } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { getFaustIds } from "../../../../core/utils/helpers/record";
import { isBlocked } from "../../../../core/utils/helpers/user";
import { ButtonSize } from "../../../../core/utils/types/button";
import UseReservableManifestations from "../../../../core/utils/UseReservableManifestations";
import MaterialButtonUserBlocked from "../generic/MaterialButtonUserBlocked";
import MaterialButtonReservePhysical from "./MaterialButtonPhysical";
import MaterialButtonLoading from "../generic/MaterialButtonLoading";
import MaterialButtonDisabled from "../generic/MaterialButtonDisabled";
import { useText } from "../../../../core/utils/text";
import { usePatronData } from "../../../../core/utils/helpers/usePatronData";
import useGetAvailability from "../../../../core/utils/useGetAvailability";
import { useConfig } from "../../../../core/utils/config";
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
  const config = useConfig();
  const faustIds = getFaustIds(records);
  const pids = records.map(({ pid }) => pid);
  // We extract loading of Availability here, as it isn't possible within
  // UseReservableManifestations. React query uses cached version of the data
  // so we can determine if the request inside UseReservableManifestations is
  // loading this way.
  const { isLoading: isLoadingAvailability } = useGetAvailability({
    faustIds,
    config
  });
  const { reservableManifestations } = UseReservableManifestations({
    records
  });
  const { data: userData, isLoading } = usePatronData();
  const isUserBlocked = userData?.patron ? isBlocked(userData.patron) : false;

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
