import React from "react";
import { AvailabilityV3 } from "../../core/fbs/model";
import { resolveAvailabilitySource } from "../../core/utils/helpers/availability-source";
import { Loadable } from "../../core/utils/helpers/loadable";
import {
  getMaterialTypes,
  divideManifestationsByMaterialType
} from "../../core/utils/helpers/manifestation-material-type";
import { constructMaterialUrl } from "../../core/utils/helpers/url";
import { WorkId } from "../../core/utils/types/ids";
import { useUrls } from "../../core/utils/url";
import { AvailabilityLabel } from "./availability-label";
import { Manifestation } from "../../core/utils/types/entities";

export type AvailabilityLabelsProps = {
  manifestations: Manifestation[];
  workId: WorkId;
  selectedMaterialType?: string;
  onSelectMaterialType?: (materialType: string) => void;
  cursorPointer?: boolean;
  /**
   * The FBS availability of the manifestations, when the caller has already
   * asked for it. Without it each physical label asks on its own.
   */
  physicalAvailability?: Loadable<AvailabilityV3[]>;
};

/** One availability label per material type of the given manifestations. */
export const AvailabilityLabels: React.FC<AvailabilityLabelsProps> = ({
  manifestations,
  workId,
  selectedMaterialType,
  onSelectMaterialType,
  cursorPointer = false,
  physicalAvailability
}) => {
  const u = useUrls();
  const materialUrl = u("materialUrl");
  const allMaterialTypes = getMaterialTypes(manifestations);
  const manifestationsByMaterialType =
    divideManifestationsByMaterialType(manifestations);

  return (
    <>
      {allMaterialTypes.map((materialType) => (
        <AvailabilityLabel
          key={materialType}
          manifestText={materialType}
          source={resolveAvailabilitySource(
            manifestationsByMaterialType[materialType]
          )}
          physicalAvailability={physicalAvailability}
          url={constructMaterialUrl(materialUrl, workId, materialType)}
          cursorPointer={cursorPointer}
          selected={materialType === selectedMaterialType}
          handleSelectManifestation={
            onSelectMaterialType
              ? () => onSelectMaterialType(materialType)
              : undefined
          }
          isVisualOnly={allMaterialTypes.length === 1}
        />
      ))}
    </>
  );
};
