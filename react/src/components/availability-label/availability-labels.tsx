import React from "react";
import { AvailabilityV3 } from "../../core/fbs/model";
import { getAllFaustIds } from "../../core/utils/helpers/general";
import {
  getMaterialTypes,
  divideManifestationsByMaterialType
} from "../../core/utils/helpers/manifestation-material-type";
import {
  Loadable,
  resolvePhysicalAvailabilityStatus
} from "../../core/utils/helpers/physical-reservation";
import { constructMaterialUrl } from "../../core/utils/helpers/url";
import { WorkId } from "../../core/utils/types/ids";
import { useUrls } from "../../core/utils/url";
import { AvailabilityLabel, AvailabilityLabelView } from "./availability-label";
import { Manifestation } from "../../core/utils/types/entities";
import { getPublizonManifestation } from "../../core/utils/helpers/digital-loanable-manifestation";
import { isArticleByLabelText, isOnline } from "./helper";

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
      {allMaterialTypes.map((materialType) => {
        const manifestationsOfMaterialType =
          manifestationsByMaterialType[materialType];
        const faustIds = getAllFaustIds(manifestationsOfMaterialType).sort();
        const accessTypeCodes = manifestationsOfMaterialType.flatMap(
          (manifestation) =>
            manifestation.accessTypes.map((accessType) => accessType.code)
        );
        const url = constructMaterialUrl(materialUrl, workId, materialType);
        const isSelected = materialType === selectedMaterialType;
        const handleSelect = onSelectMaterialType
          ? () => onSelectMaterialType(materialType)
          : undefined;
        const isTheOnlyLabel = allMaterialTypes.length === 1;
        const key = faustIds.join("-");

        if (physicalAvailability && !isOnline(accessTypeCodes)) {
          return (
            <AvailabilityLabelView
              key={key}
              manifestText={materialType}
              status={resolvePhysicalAvailabilityStatus({
                availability: physicalAvailability,
                faustIds,
                isArticle: isArticleByLabelText(materialType)
              })}
              url={url}
              cursorPointer={cursorPointer}
              selected={isSelected}
              handleSelectManifestation={handleSelect}
              isVisualOnly={isTheOnlyLabel}
            />
          );
        }

        // The provider's answer about the lent edition, whether or not our
        // reader or player can open its type.
        const identifier =
          getPublizonManifestation(manifestationsOfMaterialType)?.identifier ??
          null;

        return (
          <AvailabilityLabel
            key={key}
            manifestText={materialType}
            faustIds={faustIds}
            accessTypes={accessTypeCodes}
            identifier={identifier}
            url={url}
            cursorPointer={cursorPointer}
            selected={isSelected}
            handleSelectManifestation={handleSelect}
            isVisualOnly={isTheOnlyLabel}
          />
        );
      })}
    </>
  );
};
