import { AccessTypeCodeEnum } from "../../core/dbc-gateway/generated/graphql";
import { FaustId, PublizonIdentifier } from "../../core/utils/types/ids";
import { isOnline } from "./helper";
import useOnlineAvailabilityDataDeprecated from "./useOnlineAvailabilityDataDeprecated";
import usePhysicalAvailabilityDataDeprecated from "./usePhysicalAvailabilityDataDeprecated";

// Deprecated: asks FBS and service-layer v1. Kept for
// AvailabilityLabelDeprecated; the material page uses useAvailabilityData
// (./useAvailabilityData), which asks service-layer-v2. Remove together with
// AvailabilityLabelDeprecated.
const useAvailabilityDataDeprecated = ({
  accessTypes,
  faustIds,
  manifestText,
  identifier,
  enabled = true
}: {
  accessTypes: AccessTypeCodeEnum[];
  faustIds: FaustId[];
  manifestText: string;
  identifier: PublizonIdentifier | null;
  enabled?: boolean;
}) => {
  const availabilityOnline = useOnlineAvailabilityDataDeprecated({
    enabled: isOnline(accessTypes) && enabled,
    identifier
  });

  const availabilityPhysical = usePhysicalAvailabilityDataDeprecated({
    enabled: !isOnline(accessTypes) && enabled,
    faustIds,
    manifestText
  });

  if (isOnline(accessTypes)) {
    return availabilityOnline;
  }

  return availabilityPhysical;
};

export default useAvailabilityDataDeprecated;
