import React from "react";
import {
  getAllFaustIds,
  getMaterialType,
  getMaterialTypes
} from "../../core/utils/helpers/general";
import {
  constructMaterialUrl,
  setQueryParametersInUrl
} from "../../core/utils/helpers/url";
import { WorkId } from "../../core/utils/types/ids";
import { useUrls } from "../../core/utils/url";
import { AvailabilityLabelDeprecated } from "./availability-label-deprecated";
import { Manifestation } from "../../core/utils/types/entities";
import { divideManifestationsByMaterialType } from "../../apps/material/helper";
import { getPublizonManifestation } from "../../core/utils/helpers/digital-loanable-manifestation";

export interface AvailabilityLabelsDeprecatedProps {
  manifestations: Manifestation[];
  workId: WorkId;
  selectedManifestations?: Manifestation[];
  setSelectedManifestations?: (manifestations: Manifestation[]) => void;
  cursorPointer?: boolean;
}

// Deprecated: reads FBI manifestations. Kept for search-result and favorites-
// list (through card-list-item) and series; the material page uses
// AvailabilityLabels (./availability-labels), which reads service-layer-v2.
// Remove once those apps read their works from service-layer-v2.
export const AvailabilityLabelsDeprecated: React.FC<
  AvailabilityLabelsDeprecatedProps
> = ({
  manifestations,
  workId,
  selectedManifestations,
  setSelectedManifestations,
  cursorPointer = false
}) => {
  const u = useUrls();
  const materialUrl = u("materialUrl");
  const allMaterialTypes = getMaterialTypes(manifestations);
  const manifestationsByMaterialType =
    divideManifestationsByMaterialType(manifestations);

  // Map over the distinct material types and assign manifestations of that type to each label
  return (
    <>
      {allMaterialTypes.map((materialType) => {
        const isTheOnlyLabel = allMaterialTypes.length === 1;
        const manifestationsOfMaterialType =
          manifestationsByMaterialType[materialType];
        const faustIds = getAllFaustIds(manifestationsOfMaterialType).sort();
        // The provider's answer about the lent edition, whether or not our
        // reader or player can open its type.
        const identifier =
          getPublizonManifestation(manifestationsOfMaterialType)?.identifier ??
          null;
        const url = constructMaterialUrl(materialUrl, workId, materialType);
        const accessTypesCodes = manifestationsOfMaterialType
          .map((manifest) =>
            manifest.accessTypes.map((accessType) => accessType.code)
          )
          .flat();

        return (
          <AvailabilityLabelDeprecated
            key={faustIds.join("-")}
            url={url}
            cursorPointer={cursorPointer}
            faustIds={faustIds}
            manifestText={materialType}
            accessTypes={accessTypesCodes}
            selected={
              selectedManifestations &&
              materialType === getMaterialType(selectedManifestations)
            }
            handleSelectManifestation={
              setSelectedManifestations
                ? () => {
                    setSelectedManifestations(manifestationsOfMaterialType);
                    setQueryParametersInUrl({
                      type: materialType
                    });
                  }
                : undefined
            }
            identifier={identifier}
            isVisualOnly={isTheOnlyLabel}
          />
        );
      })}
    </>
  );
};
