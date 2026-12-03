import { sortBy } from "lodash";
import {
  AvailabilityV3,
  HoldingsForBibliographicalRecordLogisticsV1
} from "../../fbs/model";
import { Manifestation } from "../types/entities";
import { FaustId, Pid } from "../types/ids";
import { convertPostIdToFaustId } from "./general";
import { getTotalHoldings, getTotalReservations } from "./holdings";
import { AvailableMaterialAction } from "./material-action";

/** The answer to a question that is asked of FBS, while and after it loads. */
export type Loadable<Data> = { data: Data | undefined; isLoading: boolean };

export type AvailabilityStatus = "loading" | "available" | "unavailable";

// FBS names its records by faust id.
const isRecordOf =
  (faustIds: FaustId[]) =>
  ({ recordId }: { recordId: string }) =>
    faustIds.some((faustId) => faustId === recordId);

/** Whether any of the given records is on the shelf somewhere. */
export const resolvePhysicalAvailabilityStatus = ({
  availability,
  faustIds,
  isArticle
}: {
  availability: Loadable<AvailabilityV3[]>;
  faustIds: FaustId[];
  isArticle: boolean;
}): AvailabilityStatus => {
  // Articles are always available.
  if (isArticle) {
    return "available";
  }

  if (!availability.data) {
    return availability.isLoading ? "loading" : "unavailable";
  }

  const records = availability.data.filter(isRecordOf(faustIds));

  return records.some((record) => record.available)
    ? "available"
    : "unavailable";
};

/** The manifestations FBS says can be reserved. */
export const getReservableManifestations = (
  manifestations: Manifestation[],
  availabilityRecords: AvailabilityV3[]
) => {
  const reservableFaustIds = availabilityRecords
    .filter((record) => record.reservable)
    .map((record) => record.recordId);

  return manifestations.filter((manifestation) =>
    reservableFaustIds.includes(convertPostIdToFaustId(manifestation.pid))
  );
};

/** The manifestations that another library can deliver. */
const getPidsReservableFromAnotherLibrary = (
  manifestations: Manifestation[]
): Pid[] => {
  const interLibraryManifestations = manifestations.filter(
    ({ catalogueCodes }) =>
      catalogueCodes?.otherCatalogues.some((code) => code.startsWith("OVE"))
  );

  return interLibraryManifestations.map(({ pid }) => pid);
};

/**
 * How a physical material can be reserved.
 *
 * - `local`: through the library's own holdings. Carries the manifestations
 *   that can be reserved, which may be none.
 * - `interlibrary`: the library holds nothing that can be reserved, but
 *   another library can deliver it.
 */
export type PhysicalReservation =
  | { kind: "loading" }
  | {
      kind: "local";
      reservableManifestations: Manifestation[];
      holdings: HoldingsForBibliographicalRecordLogisticsV1[] | undefined;
    }
  | { kind: "interlibrary"; pids: Pid[] };

/**
 * Decides how the given manifestations can be reserved. The holdings must be
 * those of exactly these manifestations.
 */
export const resolvePhysicalReservation = ({
  manifestations,
  availability,
  holdings
}: {
  manifestations: Manifestation[];
  availability: Loadable<AvailabilityV3[]>;
  holdings: Loadable<HoldingsForBibliographicalRecordLogisticsV1[]>;
}): PhysicalReservation => {
  const interLibraryPids = getPidsReservableFromAnotherLibrary(manifestations);
  // The holdings only matter when another library could deliver the material.
  const isWaitingForHoldings =
    interLibraryPids.length > 0 && holdings.isLoading;

  if (availability.isLoading || isWaitingForHoldings) {
    return { kind: "loading" };
  }

  const hasReservableHoldings = holdings.data?.some(
    (record) => record.reservable
  );

  if (!hasReservableHoldings && interLibraryPids.length > 0) {
    return { kind: "interlibrary", pids: interLibraryPids };
  }

  return {
    kind: "local",
    reservableManifestations: getReservableManifestations(
      manifestations,
      availability.data ?? []
    ),
    holdings: holdings.data
  };
};

/**
 * The reservable manifestation with the shortest queue, when it is not one
 * of those being reserved. Carries its queue length.
 */
export const getLeastReservedOtherManifestation = ({
  manifestations,
  availabilityRecords,
  currentPids
}: {
  manifestations: Manifestation[];
  availabilityRecords: AvailabilityV3[];
  currentPids: Pid[];
}) => {
  const reservableRecords = availabilityRecords.filter(
    (record) => record.reservable
  );
  const [leastReservedRecord] = sortBy(reservableRecords, "reservations");
  const leastReservedManifestation = manifestations.find(
    (manifestation) =>
      convertPostIdToFaustId(manifestation.pid) ===
      leastReservedRecord?.recordId
  );

  if (
    !leastReservedManifestation ||
    currentPids.includes(leastReservedManifestation.pid)
  ) {
    return null;
  }

  return { ...leastReservedManifestation, ...leastReservedRecord };
};

/** The stock and reservation counts shown next to a physical material. */
export const getStockAndReservationCounts = (
  holdings: HoldingsForBibliographicalRecordLogisticsV1[]
) => ({
  stockCount: getTotalHoldings(holdings),
  reservationCount: getTotalReservations(holdings)
});

type ReservePhysicalAction = Extract<
  AvailableMaterialAction,
  { kind: "reserve-physical" }
>;

/**
 * A material action together with the data its buttons and texts need. Only
 * a physical reservation needs any: how the material can be reserved.
 */
export type PreparedMaterialAction =
  | Exclude<AvailableMaterialAction, ReservePhysicalAction>
  | (ReservePhysicalAction & { reservation: PhysicalReservation });

export const prepareMaterialAction = (
  action: AvailableMaterialAction,
  fbs: {
    availability: Loadable<AvailabilityV3[]>;
    holdings: Loadable<HoldingsForBibliographicalRecordLogisticsV1[]>;
  }
): PreparedMaterialAction => {
  if (action.kind !== "reserve-physical") {
    return action;
  }

  return {
    ...action,
    reservation: resolvePhysicalReservation({
      manifestations: action.manifestations,
      ...fbs
    })
  };
};
