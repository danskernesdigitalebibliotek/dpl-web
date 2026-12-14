import { uniq } from "lodash";
import { type WorkRecord } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import {
  DigitalLoanableRecord,
  isArticle,
  isPeriodical,
  isPhysical
} from "../../core/utils/helpers/record";

// If a record has several types we only are interested in the first one.
export const getMaterialTypesOfRecords = (records: readonly WorkRecord[]) =>
  uniq(records.map(({ materialType }) => materialType).filter(Boolean));

export const getMaterialTypeOfRecords = (records: readonly WorkRecord[]) =>
  // "Unknown" should never happen.
  getMaterialTypesOfRecords(records)[0] ?? "Unknown";

export const shouldShowMaterialAvailabilityText = (
  records: readonly WorkRecord[],
  loanableRecord: DigitalLoanableRecord | null
) => {
  const shouldShowOnlineAvailability = loanableRecord !== null;

  const shouldShowPhysicalAvailability =
    isPhysical(records) && !isPeriodical(records) && !isArticle(records);

  return shouldShowOnlineAvailability || shouldShowPhysicalAvailability;
};

// Only one language code sets the lang attribute; undefined leaves it unset.
export const getLanguageCodeOfRecords = (records: readonly WorkRecord[]) => {
  const codes = uniq(
    records.flatMap(({ languages }) => languages.map(({ isoCode }) => isoCode))
  );
  return (codes.length === 1 && codes[0]) || undefined;
};
