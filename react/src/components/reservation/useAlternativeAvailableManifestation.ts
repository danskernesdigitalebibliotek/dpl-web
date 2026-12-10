import { useState } from "react";
import { useDeepCompareEffect } from "react-use";
import {
  type Work,
  type WorkRecord
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { AvailabilityV3 } from "../../core/fbs/model";
import { Pid } from "../../core/utils/types/ids";
import { useConfig } from "../../core/utils/config";
import useGetAvailability from "../../core/utils/useGetAvailability";
import { getFaustIds } from "../../core/utils/helpers/record";

type RecordWithAvailability = {
  record: WorkRecord;
  availabilityRemote: AvailabilityV3;
};

const useAlternativeAvailableManifestation = (
  work: Work,
  currentManifestationPids: Pid[]
) => {
  const config = useConfig();
  const [isOtherManifestationPreferred, setIsOtherManifestationPreferred] =
    useState(false);
  const [otherManifestationPreferred, setOtherManifestationPreferred] =
    useState<RecordWithAvailability | null>(null);

  const faustIds = getFaustIds(work.records);
  const { data: availabilityData } = useGetAvailability({
    faustIds,
    config
  });

  useDeepCompareEffect(() => {
    if (availabilityData) {
      const reservableData = availabilityData.filter(
        (manifestation) => manifestation.reservable
      );

      const sortedReservableData = reservableData.sort((a, b) => {
        return a.reservations - b.reservations;
      });

      const leastReservedData = sortedReservableData.shift();
      if (!leastReservedData) {
        return;
      }

      const leastReservedRecord = work.records.find(
        (record) => record.faustId === leastReservedData.recordId
      );
      if (!leastReservedRecord) {
        return;
      }

      if (!currentManifestationPids.includes(leastReservedRecord.pid)) {
        setIsOtherManifestationPreferred(true);
        setOtherManifestationPreferred({
          record: leastReservedRecord,
          availabilityRemote: leastReservedData
        });
      }
    }
  }, [availabilityData, currentManifestationPids, work]);

  return { isOtherManifestationPreferred, otherManifestationPreferred };
};

export default useAlternativeAvailableManifestation;
