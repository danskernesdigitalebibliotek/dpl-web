import {
  type OpensInType,
  type RecordAccess,
  type WorkRecord
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import articleTypes from "../types/article-types";
import { FaustId, PublizonIdentifier } from "../types/ids";
import { ManifestationMaterialType } from "../types/material-type";

// The service-layer-v2 counterparts of the FBI-shaped helpers in
// material-buttons/helper.ts, components/material/helper.ts and
// digital-loanable-manifestation.ts, for the code that reads WorkRecords.

type Records = readonly WorkRecord[];

export const hasAccessType = (code: "PHYSICAL" | "ONLINE", records: Records) =>
  records.some((record) => record.hasAccessType(code));

export const hasAccess = (type: RecordAccess["type"], records: Records) =>
  records.some((record) =>
    record.access.some((access) => access.type === type)
  );

export const hasMaterialType = (materialType: string, records: Records) =>
  records.some((record) =>
    record.materialTypes.some(
      (type) => type.toLowerCase() === materialType.toLowerCase()
    )
  );

export const isArticle = (records: Records) =>
  articleTypes.some((type) => hasMaterialType(type, records));

export const isPhysical = (records: Records) =>
  hasAccessType("PHYSICAL", records);

export const isPeriodical = (records: Records) =>
  [
    ManifestationMaterialType.magazine,
    ManifestationMaterialType.yearBook,
    ManifestationMaterialType.yearBookOnline,
    ManifestationMaterialType.newspaper
  ].some((type) => hasMaterialType(type, records));

export const getFaustIds = (records: Records) =>
  records.map((record) => record.faustId as FaustId);

/** Newest first; editions from the same year go by edition number. */
export const newestFirst = (records: Records): WorkRecord[] =>
  [...records].sort(
    (a, b) =>
      (b.publicationYear ?? 0) - (a.publicationYear ?? 0) ||
      (a.editionNumber !== null && b.editionNumber !== null
        ? b.editionNumber - a.editionNumber
        : 0)
  );

export type PublizonRecord = {
  record: WorkRecord;
  identifier: PublizonIdentifier;
};

// The record a provider is asked about and lends, or null when none of them
// carries a PUBLIZON identifier. Several editions of one material type can,
// and the reader expects the newest. No ISBN stands in for a missing PUBLIZON
// identifier: the leading ISBN is not always the one a provider lends.
export const getPublizonRecord = (records: Records): PublizonRecord | null => {
  const [record] = newestFirst(
    records.filter((candidate) => candidate.publizonId !== null)
  );
  return record?.publizonId
    ? { record, identifier: record.publizonId as PublizonIdentifier }
    : null;
};

// Read from the catalogue, because the page decides before any loan exists
// and for either provider. Once lent, the loan's own type decides - see
// opensIn in the service layer.
const readerTypes: string[] = [
  ManifestationMaterialType.ebook,
  ManifestationMaterialType.pictureBookOnline,
  ManifestationMaterialType.animatedSeriesOnline,
  ManifestationMaterialType.yearBookOnline
];

const playerTypes: string[] = [
  ManifestationMaterialType.audioBook,
  ManifestationMaterialType.podcast,
  ManifestationMaterialType.musicOnline,
  ManifestationMaterialType.audioBookTape
];

const catalogueOpensIn = (record: WorkRecord): OpensInType | null => {
  if (readerTypes.some((type) => record.materialTypes.includes(type)))
    return "reader";
  if (playerTypes.some((type) => record.materialTypes.includes(type)))
    return "player";
  return null;
};

export type DigitalLoanableRecord = PublizonRecord & { opensIn: OpensInType };

/**
 * The record of a material type that is lent out, the id it is lent by and
 * where it opens - or null when we cannot lend it. The one way to pick the
 * lent one, so the header, the loan modal and the edition switch agree.
 */
export const getDigitalLoanableRecord = (
  records: Records
): DigitalLoanableRecord | null => {
  const lendable = getPublizonRecord(records);
  if (!lendable) return null;
  const opensIn = catalogueOpensIn(lendable.record);
  return opensIn ? { ...lendable, opensIn } : null;
};

// ************** VITEST ***************
if (import.meta.vitest) {
  const { describe, expect, it } = import.meta.vitest;
  const { Work } =
    await import("@danskernesdigitalebibliotek/dpl-service-layer-v2");

  const record = (
    pid: string,
    materialType: string,
    year: number,
    publizonId?: string
  ) => ({
    pid,
    titles: { main: ["Titel"] },
    materialTypes: [{ materialTypeSpecific: { display: materialType } }],
    edition: { publicationYear: { year } },
    identifiers: publizonId ? [{ type: "PUBLIZON", value: publizonId }] : []
  });

  const recordsOf = (...all: ReturnType<typeof record>[]) =>
    Work.createFromFbi({
      work: {
        workId: "work-of:870970-basis:1",
        titles: { full: ["Titel"] },
        manifestations: { all }
      }
    })?.records ?? [];

  describe("getDigitalLoanableRecord", () => {
    it("lends the newest edition a provider has, and opens it by its type", () => {
      const records = recordsOf(
        record("870970-basis:1", "e-bog", 2010, "9780000000001"),
        record("870970-basis:2", "e-bog", 2020, "9780000000002"),
        record("870970-basis:3", "e-bog", 2024)
      );
      expect(getDigitalLoanableRecord(records)).toMatchObject({
        identifier: "9780000000002",
        opensIn: "reader"
      });
    });

    it("lends nothing a provider has no id for", () => {
      expect(
        getDigitalLoanableRecord(
          recordsOf(record("870970-basis:1", "bog", 2020))
        )
      ).toBeNull();
    });
  });

  describe("isPeriodical", () => {
    it("knows a magazine", () => {
      expect(
        isPeriodical(recordsOf(record("870970-basis:1", "tidsskrift", 2020)))
      ).toBe(true);
      expect(
        isPeriodical(recordsOf(record("870970-basis:1", "bog", 2020)))
      ).toBe(false);
    });
  });
}
