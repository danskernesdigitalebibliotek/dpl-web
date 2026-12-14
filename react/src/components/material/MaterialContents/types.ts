import type {
  ContentsEntry,
  ContentsSection
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";

export type ContentsArray = readonly ContentsSection[];

// Entries nest the same shape at every level.
export type ContentEntry = ContentsEntry;
export type ContentSublevel = ContentsEntry;
export type ContentSublevelLast = ContentsEntry;
