import { sortBy } from "lodash";
import {
  AvailabilityV3,
  HoldingsForBibliographicalRecordLogisticsV1
} from "../../fbs/model";
import { AvailabilityStatus } from "../types/availability-status";
import { Manifestation, Patron } from "../types/entities";
import { FaustId, Pid } from "../types/ids";
import {
  convertPostIdToFaustId,
  getLatestManifestation,
  materialIsFiction
} from "./general";
import { getTotalHoldings, getTotalReservations } from "./holdings";
import { Loadable, mapLoaded } from "./loadable";
import { isNonEmpty, NonEmptyArray } from "./non-empty-array";
import { isPatronBlocked, PatronSession } from "./patron-session";

const getReservableRecords = (availabilityRecords: AvailabilityV3[]) =>
  availabilityRecords.filter((record) => record.reservable);

// FBS names its records by faust id.
export const isRecordOf =
  (faustIds: FaustId[]) =>
  ({ recordId }: { recordId: string }) =>
    faustIds.some((faustId) => faustId === recordId);

export const findManifestationOfRecord = (
  manifestations: Manifestation[],
  { recordId }: { recordId: string }
) =>
  manifestations.find(
    (manifestation) => convertPostIdToFaustId(manifestation.pid) === recordId
  );

/** Whether any of the records FBS answered with is on the shelf somewhere. */
export const getAvailabilityStatusOfRecords = (
  availability: Loadable<AvailabilityV3[]>
): AvailabilityStatus => {
  if (availability.status === "loading") {
    return "loading";
  }

  if (availability.status === "failed") {
    return "unavailable";
  }

  return availability.data.some((record) => record.available)
    ? "available"
    : "unavailable";
};

/** Whether any of the records with the given faust ids is on the shelf. */
export const resolvePhysicalAvailabilityStatus = ({
  availability,
  faustIds
}: {
  availability: Loadable<AvailabilityV3[]>;
  faustIds: FaustId[];
}): AvailabilityStatus =>
  getAvailabilityStatusOfRecords(
    mapLoaded(availability, (records) => records.filter(isRecordOf(faustIds)))
  );

export const isRecordOfManifestation = ({ pid }: Manifestation) =>
  isRecordOf([convertPostIdToFaustId(pid)]);

/** The manifestations FBS says can be reserved. */
const getReservableManifestations = (
  manifestations: Manifestation[],
  availabilityRecords: AvailabilityV3[]
) => {
  const reservableRecords = getReservableRecords(availabilityRecords);

  return manifestations.filter((manifestation) =>
    reservableRecords.some(isRecordOfManifestation(manifestation))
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

type Holdings = HoldingsForBibliographicalRecordLogisticsV1[];

/**
 * How a physical material can be reserved.
 *
 * - `unknown`: FBS did not answer, so nothing can be said.
 * - `local`: through the library's own holdings. Carries the manifestations
 *   that can be reserved, which may be none.
 * - `interlibrary`: the library holds nothing that can be reserved, but
 *   another library can deliver it.
 */
export type PhysicalReservation =
  | { kind: "loading" }
  | { kind: "unknown" }
  | {
      kind: "local";
      reservableManifestations: Manifestation[];
      holdings: Loadable<Holdings>;
    }
  | { kind: "interlibrary"; pids: NonEmptyArray<Pid> };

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
  holdings: Loadable<Holdings>;
}): PhysicalReservation => {
  const interLibraryPids = getPidsReservableFromAnotherLibrary(manifestations);
  const canComeFromAnotherLibrary = isNonEmpty(interLibraryPids);
  // The holdings only matter when another library could deliver the material.
  const isWaitingForHoldings =
    canComeFromAnotherLibrary && holdings.status === "loading";

  if (availability.status === "loading" || isWaitingForHoldings) {
    return { kind: "loading" };
  }

  if (canComeFromAnotherLibrary) {
    if (holdings.status !== "loaded") {
      return { kind: "unknown" };
    }

    if (!holdings.data.some((record) => record.reservable)) {
      return { kind: "interlibrary", pids: interLibraryPids };
    }
  }

  if (availability.status === "failed") {
    return { kind: "unknown" };
  }

  return {
    kind: "local",
    reservableManifestations: getReservableManifestations(
      manifestations,
      availability.data
    ),
    holdings
  };
};

/**
 * Which of the reservable manifestations a reservation is made for.
 */
const getManifestationsToReserve = (
  reservableManifestations: Manifestation[],
  isForOneIssue: boolean
) => {
  // An issue of a periodical usually has one manifestation - there is only
  // one version of Vogue January 2023.
  if (isForOneIssue || !isNonEmpty(reservableManifestations)) {
    return reservableManifestations;
  }
  // Newer editions of nonfiction have more accurate content, so the latest
  // edition is the one to reserve.
  if (!materialIsFiction(reservableManifestations[0])) {
    return [getLatestManifestation(reservableManifestations)];
  }
  // Editions of fiction differ in appearance only, so whichever one comes
  // home first will do.
  return reservableManifestations;
};

/**
 * Where a reservation is sent when the patron confirms it.
 *
 * - `fbs`: to the library's own system.
 * - `open-order`: to another library, which answers by email.
 * - `missing-email`: another library could deliver, but has nowhere to answer.
 * - `not-possible`: nothing can be reserved.
 */
export type ReservationSubmit =
  | { kind: "fbs"; manifestations: NonEmptyArray<Manifestation> }
  | { kind: "open-order"; pids: NonEmptyArray<Pid> }
  | { kind: "missing-email" }
  | { kind: "not-possible" };

export const resolveReservationSubmit = ({
  reservation,
  patron,
  isForOneIssue
}: {
  reservation: PhysicalReservation;
  patron: Pick<Patron, "emailAddress">;
  isForOneIssue: boolean;
}): ReservationSubmit => {
  switch (reservation.kind) {
    // The receiving library answers an order by email, so an order without
    // an address is one it cannot fulfil.
    case "interlibrary":
      return patron.emailAddress
        ? { kind: "open-order", pids: reservation.pids }
        : { kind: "missing-email" };

    case "local": {
      const manifestations = getManifestationsToReserve(
        reservation.reservableManifestations,
        isForOneIssue
      );

      return isNonEmpty(manifestations)
        ? { kind: "fbs", manifestations }
        : { kind: "not-possible" };
    }

    case "loading":
    case "unknown":
      return { kind: "not-possible" };
  }
};

/**
 * What the buttons of a physical material show.
 *
 * - `local` and `interlibrary`: a button that opens the reservation modal.
 * - `blocked`: the patron may not reserve.
 * - `cannot-reserve`: nothing can be reserved, or it is not known whether.
 */
export type PhysicalButtonsState =
  | { kind: "loading" }
  | {
      kind: "ready";
      reserve: "local" | "interlibrary" | "blocked" | "cannot-reserve";
      canBeFoundOnShelf: boolean;
    };

export const resolvePhysicalButtonsState = ({
  reservation,
  session
}: {
  reservation: PhysicalReservation;
  session: PatronSession;
}): PhysicalButtonsState => {
  if (reservation.kind === "loading" || session.status === "loading") {
    return { kind: "loading" };
  }

  const resolveReserve = () => {
    if (session.status === "patron-unavailable") {
      return "cannot-reserve";
    }

    const hasNothingToReserve =
      reservation.kind === "unknown" ||
      (reservation.kind === "local" &&
        !isNonEmpty(reservation.reservableManifestations));

    if (hasNothingToReserve) {
      return "cannot-reserve";
    }

    // Anonymous users get the reservation button too. There is no way to see
    // if they are blocked, so the button sends them to the login page instead.
    if (isPatronBlocked(session)) {
      return "blocked";
    }

    return reservation.kind === "interlibrary" ? "interlibrary" : "local";
  };

  return {
    kind: "ready",
    reserve: resolveReserve(),
    // What another library delivers is not on the shelf here.
    canBeFoundOnShelf: reservation.kind !== "interlibrary"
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
  const reservableRecords = getReservableRecords(availabilityRecords);
  const [leastReservedRecord] = sortBy(reservableRecords, "reservations");
  const leastReservedManifestation = leastReservedRecord
    ? findManifestationOfRecord(manifestations, leastReservedRecord)
    : undefined;

  if (
    !leastReservedManifestation ||
    currentPids.includes(leastReservedManifestation.pid)
  ) {
    return null;
  }

  return { ...leastReservedManifestation, ...leastReservedRecord };
};

/** The stock and reservation counts shown next to a physical material. */
export const getStockAndReservationCounts = (holdings: Holdings) => ({
  stockCount: getTotalHoldings(holdings),
  reservationCount: getTotalReservations(holdings)
});
