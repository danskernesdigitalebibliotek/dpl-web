import { AccessTypeCodeEnum } from "../../core/dbc-gateway/generated/graphql";
import { FaustId, PublizonIdentifier } from "../../core/utils/types/ids";
import { isOnline } from "./helper";
import useOnlineAvailabilityData from "./useOnlineAvailabilityData";
import usePhysicalAvailabilityData from "./usePhysicalAvailabilityData";

const useAvailabilityData = ({
  accessTypes,
  faustIds,
  isArticle,
  identifier,
  enabled = true
}: {
  accessTypes: AccessTypeCodeEnum[];
  faustIds: FaustId[];
  isArticle: boolean;
  identifier: PublizonIdentifier | null;
  enabled?: boolean;
}) => {
  const availabilityOnline = useOnlineAvailabilityData({
    enabled: isOnline(accessTypes) && enabled,
    identifier
  });

  const availabilityPhysical = usePhysicalAvailabilityData({
    enabled: !isOnline(accessTypes) && enabled,
    faustIds,
    isArticle
  });

  if (isOnline(accessTypes)) {
    return availabilityOnline;
  }

  return availabilityPhysical;
};

export default useAvailabilityData;
