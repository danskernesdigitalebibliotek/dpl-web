import { useEffect, useState } from "react";
import { type WorkRecord } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { getAvailability } from "../../apps/material/helper";
import { getFaustIds } from "./helpers/record";
import { useConfig } from "./config";
import { getMaterialTypeOfRecords } from "../../components/material/helper";

const UseReservableManifestations = ({
  records,
  type
}: {
  records: readonly WorkRecord[];
  type?: string;
}) => {
  const config = useConfig();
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
      const data = await getAvailability({ faustIds, config });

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
    config
  ]);

  return {
    reservableManifestations,
    unReservableManifestations
  };
};

export default UseReservableManifestations;
