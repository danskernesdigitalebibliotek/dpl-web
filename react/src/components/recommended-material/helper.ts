import {
  type Work,
  type WorkRecord
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { newestFirst } from "../../core/utils/helpers/record";

/**
 * The record to show for a work in the given material type: the best
 * representation if it has the type, else the newest record of the type,
 * else the best representation.
 */
export const getRecordBasedOnType = (
  work: Work,
  materialType: string
): WorkRecord => {
  if (work.bestRepresentation.materialType === materialType) {
    return work.bestRepresentation;
  }
  return (
    newestFirst(work.recordsByMaterialType.get(materialType) ?? [])[0] ??
    work.bestRepresentation
  );
};

// ************** VITEST ***************
if (import.meta.vitest) {
  const { describe, expect, it } = import.meta.vitest;
  const { Work: WorkEntity } =
    await import("@danskernesdigitalebibliotek/dpl-service-layer-v2");

  const record = (pid: string, materialType: string, year: number) => ({
    pid,
    titles: { main: ["Titel"] },
    materialTypes: [{ materialTypeSpecific: { display: materialType } }],
    edition: { publicationYear: { year } }
  });

  const work = WorkEntity.createFromFbi({
    work: {
      workId: "work-of:870970-basis:1",
      titles: { full: ["Titel"] },
      manifestations: {
        all: [
          record("870970-basis:1", "bog", 2020),
          record("870970-basis:2", "e-bog", 2010),
          record("870970-basis:3", "e-bog", 2022)
        ],
        bestRepresentation: { pid: "870970-basis:1" }
      }
    }
  }) as Work;

  describe("getRecordBasedOnType", () => {
    it("keeps the best representation when it has the type", () => {
      expect(getRecordBasedOnType(work, "bog").pid).toBe("870970-basis:1");
    });

    it("picks the newest record of the type", () => {
      expect(getRecordBasedOnType(work, "e-bog").pid).toBe("870970-basis:3");
    });

    it("falls back to the best representation", () => {
      expect(getRecordBasedOnType(work, "lydbog").pid).toBe("870970-basis:1");
    });
  });
}
