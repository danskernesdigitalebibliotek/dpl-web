import {
  Work,
  type WorkRecord
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";

// A WorkRecord from the fields of an FBI manifestation, the way the page gets them.
export const recordFromFbi = (manifestation: Record<string, unknown>) => {
  const work = Work.createFromFbi({
    work: {
      workId: "work-of:870970-basis:12345678",
      titles: { full: ["Titel"] },
      manifestations: {
        all: [
          {
            pid: "870970-basis:12345678",
            titles: { main: ["Titel"] },
            ...manifestation
          }
        ]
      }
    }
  });
  return work?.records[0] as WorkRecord;
};
