import { describe, expect, it } from "vitest";
import {
  AvailabilityV3,
  HoldingsForBibliographicalRecordLogisticsV1
} from "../../core/fbs/model";
import { PatronSession } from "../../core/utils/helpers/patron-session";
import {
  getLeastReservedOtherManifestation,
  PhysicalReservation,
  resolvePhysicalAvailabilityStatus,
  resolvePhysicalButtonsState,
  resolvePhysicalReservation,
  resolveReservationSubmit
} from "../../core/utils/helpers/physical-reservation";
import { Manifestation, Patron } from "../../core/utils/types/entities";
import { FaustId } from "../../core/utils/types/ids";

const manifestationWith = (faustId: string, otherCatalogues: string[] = []) =>
  ({
    pid: `870970-basis:${faustId}`,
    catalogueCodes: { otherCatalogues }
  }) as unknown as Manifestation;

const availabilityRecord = (
  recordId: string,
  overrides: Partial<AvailabilityV3> = {}
): AvailabilityV3 => ({
  recordId,
  available: true,
  reservable: true,
  reservations: 0,
  ...overrides
});

const holdingsRecord = (recordId: string, reservable: boolean) =>
  ({
    recordId,
    reservable,
    reservations: 0,
    holdings: []
  }) as HoldingsForBibliographicalRecordLogisticsV1;

const loaded = <Data>(data: Data) => ({ status: "loaded", data }) as const;
const loading = { status: "loading" } as const;
const failed = { status: "failed" } as const;

const patronSession = (isBlocked: boolean): PatronSession => ({
  status: "signed-in",
  patron: {} as Patron,
  isBlocked
});

describe("resolvePhysicalReservation", () => {
  it("is local, with the manifestations FBS says can be reserved", () => {
    const reservable = manifestationWith("1");
    const notReservable = manifestationWith("2");

    const result = resolvePhysicalReservation({
      manifestations: [reservable, notReservable],
      availability: loaded([
        availabilityRecord("1"),
        availabilityRecord("2", { reservable: false })
      ]),
      holdings: loaded([holdingsRecord("1", true)])
    });

    expect(result).toMatchObject({
      kind: "local",
      reservableManifestations: [reservable]
    });
  });

  it("is interlibrary when nothing local can be reserved and another library can deliver", () => {
    const result = resolvePhysicalReservation({
      manifestations: [manifestationWith("1", ["OVE202401"])],
      availability: loaded([availabilityRecord("1", { reservable: false })]),
      holdings: loaded([holdingsRecord("1", false)])
    });

    expect(result).toEqual({
      kind: "interlibrary",
      pids: ["870970-basis:1"]
    });
  });

  it("waits for the holdings before offering an interlibrary reservation", () => {
    const result = resolvePhysicalReservation({
      manifestations: [manifestationWith("1", ["OVE202401"])],
      availability: loaded([availabilityRecord("1")]),
      holdings: loading
    });

    expect(result).toEqual({ kind: "loading" });
  });

  it("does not wait for the holdings when no other library can deliver", () => {
    const result = resolvePhysicalReservation({
      manifestations: [manifestationWith("1")],
      availability: loaded([availabilityRecord("1")]),
      holdings: loading
    });

    expect(result.kind).toBe("local");
  });

  it("is unknown when FBS does not answer about the availability", () => {
    const result = resolvePhysicalReservation({
      manifestations: [manifestationWith("1")],
      availability: failed,
      holdings: loaded([holdingsRecord("1", true)])
    });

    expect(result).toEqual({ kind: "unknown" });
  });

  it("does not offer an interlibrary reservation when the holdings are unknown", () => {
    const result = resolvePhysicalReservation({
      manifestations: [manifestationWith("1", ["OVE202401"])],
      availability: loaded([availabilityRecord("1", { reservable: false })]),
      holdings: failed
    });

    expect(result).toEqual({ kind: "unknown" });
  });
});

describe("resolveReservationSubmit", () => {
  const fiction = (faustId: string, year: string) =>
    ({
      ...manifestationWith(faustId),
      fictionNonfiction: { code: "FICTION" },
      edition: { publicationYear: { display: year } }
    }) as unknown as Manifestation;
  const nonfiction = (faustId: string, year: string) =>
    ({
      ...manifestationWith(faustId),
      fictionNonfiction: { code: "NONFICTION" },
      edition: { publicationYear: { display: year } }
    }) as unknown as Manifestation;
  const local = (
    reservableManifestations: Manifestation[]
  ): PhysicalReservation => ({
    kind: "local",
    reservableManifestations,
    holdings: loaded([])
  });
  const patronWithEmail = { emailAddress: "user@example.com" };
  const patronWithoutEmail = { emailAddress: "" };

  it("reserves every reservable edition of fiction in parallel", () => {
    const editions = [fiction("1", "2001"), fiction("2", "2020")];

    expect(
      resolveReservationSubmit({
        reservation: local(editions),
        patron: patronWithEmail,
        isForOneIssue: false
      })
    ).toEqual({ kind: "fbs", manifestations: editions });
  });

  it("reserves only the latest edition of nonfiction", () => {
    const latest = nonfiction("2", "2020");

    expect(
      resolveReservationSubmit({
        reservation: local([nonfiction("1", "2001"), latest]),
        patron: patronWithEmail,
        isForOneIssue: false
      })
    ).toEqual({ kind: "fbs", manifestations: [latest] });
  });

  it("reserves every reservable manifestation of an issue of a periodical", () => {
    const manifestations = [nonfiction("1", "2001"), nonfiction("2", "2020")];

    expect(
      resolveReservationSubmit({
        reservation: local(manifestations),
        patron: patronWithEmail,
        isForOneIssue: true
      })
    ).toEqual({ kind: "fbs", manifestations });
  });

  it("is not possible when nothing can be reserved", () => {
    expect(
      resolveReservationSubmit({
        reservation: local([]),
        patron: patronWithEmail,
        isForOneIssue: false
      })
    ).toEqual({ kind: "not-possible" });
  });

  it("orders from another library when the patron has an email address", () => {
    expect(
      resolveReservationSubmit({
        reservation: { kind: "interlibrary", pids: ["870970-basis:1"] },
        patron: patronWithEmail,
        isForOneIssue: false
      })
    ).toEqual({ kind: "open-order", pids: ["870970-basis:1"] });
  });

  it("cannot order from another library without an email address", () => {
    expect(
      resolveReservationSubmit({
        reservation: { kind: "interlibrary", pids: ["870970-basis:1"] },
        patron: patronWithoutEmail,
        isForOneIssue: false
      })
    ).toEqual({ kind: "missing-email" });
  });
});

describe("resolvePhysicalButtonsState", () => {
  const reservableLocally: PhysicalReservation = {
    kind: "local",
    reservableManifestations: [manifestationWith("1")],
    holdings: loaded([])
  };
  const fromAnotherLibrary: PhysicalReservation = {
    kind: "interlibrary",
    pids: ["870970-basis:1"]
  };

  it("is loading while the reservation or the patron is", () => {
    expect(
      resolvePhysicalButtonsState({
        reservation: { kind: "loading" },
        session: { status: "anonymous" }
      })
    ).toEqual({ kind: "loading" });
    expect(
      resolvePhysicalButtonsState({
        reservation: reservableLocally,
        session: { status: "loading" }
      })
    ).toEqual({ kind: "loading" });
  });

  it("lets an anonymous visitor reserve, since nothing says they are blocked", () => {
    expect(
      resolvePhysicalButtonsState({
        reservation: reservableLocally,
        session: { status: "anonymous" }
      })
    ).toEqual({ kind: "ready", reserve: "local", canBeFoundOnShelf: true });
  });

  it("tells a blocked patron so, for both ways of reserving", () => {
    expect(
      resolvePhysicalButtonsState({
        reservation: reservableLocally,
        session: patronSession(true)
      })
    ).toMatchObject({ reserve: "blocked" });
    expect(
      resolvePhysicalButtonsState({
        reservation: fromAnotherLibrary,
        session: patronSession(true)
      })
    ).toMatchObject({ reserve: "blocked" });
  });

  it("says that nothing can be reserved before saying the patron is blocked", () => {
    expect(
      resolvePhysicalButtonsState({
        reservation: { ...reservableLocally, reservableManifestations: [] },
        session: patronSession(true)
      })
    ).toEqual({
      kind: "ready",
      reserve: "cannot-reserve",
      canBeFoundOnShelf: true
    });
  });

  it("has nothing to find on the shelf when another library delivers", () => {
    expect(
      resolvePhysicalButtonsState({
        reservation: fromAnotherLibrary,
        session: patronSession(false)
      })
    ).toEqual({
      kind: "ready",
      reserve: "interlibrary",
      canBeFoundOnShelf: false
    });
  });

  it("cannot reserve for a patron whose record did not load", () => {
    expect(
      resolvePhysicalButtonsState({
        reservation: reservableLocally,
        session: { status: "patron-unavailable" }
      })
    ).toMatchObject({ reserve: "cannot-reserve" });
  });
});

describe("resolvePhysicalAvailabilityStatus", () => {
  it("only looks at the records of the given faust ids", () => {
    const availability = loaded([
      availabilityRecord("1", { available: false }),
      availabilityRecord("2")
    ]);

    expect(
      resolvePhysicalAvailabilityStatus({
        availability,
        faustIds: ["1" as FaustId]
      })
    ).toBe("unavailable");
  });

  it("is unavailable when FBS does not answer", () => {
    expect(
      resolvePhysicalAvailabilityStatus({
        availability: failed,
        faustIds: ["1" as FaustId]
      })
    ).toBe("unavailable");
  });
});

describe("getLeastReservedOtherManifestation", () => {
  const manifestations = [manifestationWith("1"), manifestationWith("2")];
  const availabilityRecords = [
    availabilityRecord("1", { reservations: 5 }),
    availabilityRecord("2", { reservations: 1 })
  ];

  it("finds another edition with a shorter queue", () => {
    const result = getLeastReservedOtherManifestation({
      manifestations,
      availabilityRecords,
      currentPids: ["870970-basis:1"]
    });

    expect(result).toMatchObject({ pid: "870970-basis:2", reservations: 1 });
  });

  it("finds none when the shortest queue is for an edition being reserved", () => {
    const result = getLeastReservedOtherManifestation({
      manifestations,
      availabilityRecords,
      currentPids: ["870970-basis:2"]
    });

    expect(result).toBeNull();
  });
});
