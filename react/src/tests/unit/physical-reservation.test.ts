import { describe, expect, it } from "vitest";
import {
  AvailabilityV3,
  HoldingsForBibliographicalRecordLogisticsV1
} from "../../core/fbs/model";
import {
  getLeastReservedOtherManifestation,
  resolvePhysicalAvailabilityStatus,
  resolvePhysicalReservation
} from "../../core/utils/helpers/physical-reservation";
import { Manifestation } from "../../core/utils/types/entities";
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

const loaded = <Data>(data: Data) => ({ data, isLoading: false });
const loading = { data: undefined, isLoading: true };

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
        faustIds: ["1" as FaustId],
        isArticle: false
      })
    ).toBe("unavailable");
  });

  it("treats articles as always available", () => {
    expect(
      resolvePhysicalAvailabilityStatus({
        availability: loading,
        faustIds: ["1" as FaustId],
        isArticle: true
      })
    ).toBe("available");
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
