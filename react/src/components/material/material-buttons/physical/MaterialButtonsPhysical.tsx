import React from "react";
import {
  getAllFaustIds,
  getAllPids
} from "../../../../core/utils/helpers/general";
import { getMaterialType } from "../../../../core/utils/helpers/manifestation-material-type";
import { isBlocked } from "../../../../core/utils/helpers/user";
import { ButtonSize } from "../../../../core/utils/types/button";
import { Manifestation } from "../../../../core/utils/types/entities";
import UseReservableManifestations from "../../../../core/utils/UseReservableManifestations";
import MaterialButtonUserBlocked from "../generic/MaterialButtonUserBlocked";
import MaterialButtonReservePhysical from "./MaterialButtonPhysical";
import MaterialButtonLoading from "../generic/MaterialButtonLoading";
import MaterialButtonDisabled from "../generic/MaterialButtonDisabled";
import { useText } from "../../../../core/utils/text";
import { usePatronData } from "../../../../core/utils/helpers/usePatronData";
import useGetAvailability from "../../../../core/utils/useGetAvailability";
import { useConfig } from "../../../../core/utils/config";

export interface MaterialButtonsPhysicalProps {
  isSpecificManifestation?: boolean;
  manifestations: Manifestation[];
  size?: ButtonSize;
  dataCy?: string;
  isEditionPicker?: boolean;
}

const MaterialButtonsPhysical: React.FC<MaterialButtonsPhysicalProps> = ({
  isSpecificManifestation,
  manifestations,
  size,
  dataCy = "material-buttons-physical",
  isEditionPicker = false
}) => {
  const t = useText();
  const config = useConfig();
  const faustIds = getAllFaustIds(manifestations);
  const pids = getAllPids(manifestations);
  // We extract loading of Availability here, as it isn't possible within
  // UseReservableManifestations. React query uses cached version of the data
  // so we can determine if the request inside UseReservableManifestations is
  // loading this way.
  const { isLoading: isLoadingAvailability } = useGetAvailability({
    faustIds,
    config
  });
  const { reservableManifestations } = UseReservableManifestations({
    manifestations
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
      manifestationMaterialType={getMaterialType(manifestations)}
      size={size}
      isSpecificManifestation={isSpecificManifestation}
      pids={pids}
      isEditionPicker={isEditionPicker}
    />
  );
};

export default MaterialButtonsPhysical;
