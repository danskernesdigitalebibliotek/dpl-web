import { useState } from "react";
import { useDeepCompareEffect } from "react-use";
import {
  type RecordAvailabilityStatus,
  type Work,
  type WorkRecord,
  useRecordsAvailability
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { Pid } from "../../core/utils/types/ids";
import { getFaustIds } from "../../core/utils/helpers/record";
import { useExcludedBranches } from "../../core/utils/helpers/excluded-branches";

type RecordWithAvailability = {
  record: WorkRecord;
  availability: RecordAvailabilityStatus;
};

const useAlternativeAvailableManifestation = (
  work: Work,
  currentManifestationPids: Pid[]
) => {
  const [isOtherManifestationPreferred, setIsOtherManifestationPreferred] =
    useState(false);
  const [otherManifestationPreferred, setOtherManifestationPreferred] =
    useState<RecordWithAvailability | null>(null);

  const faustIds = getFaustIds(work.records);
  const { data: availabilityData } = useRecordsAvailability(
    faustIds,
    useExcludedBranches("availability")
  );

  useDeepCompareEffect(() => {
    if (availabilityData) {
      const reservableData = availabilityData.records.filter(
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
          availability: leastReservedData
        });
      }
    }
  }, [availabilityData, currentManifestationPids, work]);

  return { isOtherManifestationPreferred, otherManifestationPreferred };
};

export default useAlternativeAvailableManifestation;
