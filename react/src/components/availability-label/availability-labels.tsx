import React from "react";
import {
  type Work,
  type WorkRecord
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { constructMaterialUrl } from "../../core/utils/helpers/url";
import { useUrls } from "../../core/utils/url";
import { AvailabilityLabel } from "./availability-label";
import { UIAvailabilityLabels } from "./UIAvailabilityLabels";
import {
  getFaustIds,
  getPublizonRecord
} from "../../core/utils/helpers/record";
import { getMaterialTypeOfRecords } from "../material/helper";
import { AccessTypeCodeEnum } from "../../core/dbc-gateway/generated/graphql";

export interface AvailabilityLabelsProps {
  work: Work;
  selectedRecords: readonly WorkRecord[];
  onSelectRecords: (records: readonly WorkRecord[]) => void;
}

export const AvailabilityLabels: React.FC<AvailabilityLabelsProps> = ({
  work,
  selectedRecords,
  onSelectRecords
}) => {
  const u = useUrls();
  const materialUrl = u("materialUrl");
  const recordsByMaterialType = [...work.recordsByMaterialType];
  const selectedMaterialType = getMaterialTypeOfRecords(selectedRecords);

  // Map over the distinct material types and assign records of that type to each label
  const labels = recordsByMaterialType.map(
    ([materialType, recordsOfMaterialType]) => {
      const faustIds = getFaustIds(recordsOfMaterialType).sort();
      // The provider's answer about the lent edition, whether or not our
      // reader or player can open its type.
      const identifier =
        getPublizonRecord(recordsOfMaterialType)?.identifier ?? null;

      return {
        key: faustIds.join("-"),
        label: (
          <AvailabilityLabel
            url={constructMaterialUrl(materialUrl, work.id, materialType)}
            cursorPointer
            faustIds={faustIds}
            manifestText={materialType}
            // The codes are FBI's AccessTypeCode values, kept as strings in v2.
            accessTypes={
              recordsOfMaterialType.flatMap(
                ({ accessTypes }) => accessTypes
              ) as AccessTypeCodeEnum[]
            }
            selected={materialType === selectedMaterialType}
            // The material page keeps the selected type in the url.
            handleSelectManifestation={() =>
              onSelectRecords(recordsOfMaterialType)
            }
            identifier={identifier}
            isVisualOnly={recordsByMaterialType.length === 1}
          />
        )
      };
    }
  );

  return <UIAvailabilityLabels labels={labels} />;
};
