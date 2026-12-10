import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  type WorkRecord,
  recordsAvailabilityQuery,
  useServiceLayerConfig
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { getFaustIds } from "./helpers/record";
import { useExcludedBranches } from "./helpers/excluded-branches";
import { getMaterialTypeOfRecords } from "../../components/material/helper";

const UseReservableManifestations = ({
  records,
  type
}: {
  records: readonly WorkRecord[];
  type?: string;
}) => {
  const queryClient = useQueryClient();
  const config = useServiceLayerConfig();
  const excludedBranches = useExcludedBranches("availability");
  const faustIds = getFaustIds(records);

  const [reservableManifestations, setReservableManifestations] = useState<
    WorkRecord[] | null
  >(null);
  const [unReservableManifestations, setUnReservableManifestations] = useState<
    WorkRecord[] | null
  >(null);

  useEffect(() => {
    if (
      !records.length ||
      reservableManifestations ||
      unReservableManifestations
    ) {
      return;
    }

    const fetchAvailability = async (m: readonly WorkRecord[]) => {
      // Fetch availability data.
      const { records: data } = await queryClient.fetchQuery(
        recordsAvailabilityQuery(config, faustIds, excludedBranches)
      );

      // If we for some reason do not get any data, we return empty arrays.
      if (!data) {
        return { reservable: [], unReservable: [] };
      }

      // If type is set, filter the records by the type.
      // Otherwise leave as is.
      const filterableRecords = type
        ? m.filter((record) => getMaterialTypeOfRecords([record]) === type)
        : m;
      // Get records that are reservable.
      const reservable = filterableRecords.filter((record) =>
        data.some((item) => item.reservable && item.recordId === record.faustId)
      );
      // Get records that are unReservable.
      const unReservable = filterableRecords.filter((record) =>
        data.some(
          (item) => !item.reservable && item.recordId === record.faustId
        )
      );
      return { reservable, unReservable };
    };

    fetchAvailability(records).then(({ reservable, unReservable }) => {
      setReservableManifestations(reservable);
      setUnReservableManifestations(unReservable);
    });
  }, [
    records,
    faustIds,
    type,
    reservableManifestations,
    unReservableManifestations,
    queryClient,
    config,
    excludedBranches
  ]);

  return {
    reservableManifestations,
    unReservableManifestations
  };
};

export default UseReservableManifestations;
