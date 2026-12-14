import { uniqBy } from "lodash";
import type {
  Work,
  WorkRecord
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { ListData } from "../../components/material/MaterialDetailsList";
import { UseTextFunction } from "../../core/utils/text";

// The WorkRecord counterparts of the getManifestation* helpers in helper.ts.

export const getRecordTitle = (record: WorkRecord): string =>
  // This should never happen, so therefore ist not translated.
  record.displayTitle || "Unknown title";

export const getRecordLanguages = (record: WorkRecord) =>
  // Main languages only if there are no language notes.
  (record.languageNotes.length
    ? record.languageNotes
    : record.languages.map(({ name }) => name)
  ).join(", ");

// Only one language code sets the lang attribute; otherwise undefined leaves it out.
export const getRecordLanguageCode = (records: readonly WorkRecord[]) => {
  const languages = uniqBy(
    records.flatMap((record) => record.languages),
    "isoCode"
  );
  return (languages.length === 1 && languages[0].isoCode) || undefined;
};

export const getRecordContributors = (record: WorkRecord) =>
  record.contributors
    .map(({ name, roles }) =>
      roles.length ? `${name} (${roles.join(", ")})` : name
    )
    .join(" / ");

export const getRecordAudience = (record: WorkRecord, t: UseTextFunction) => {
  const generalAudience = record.audience.general[0] ?? "";
  const agesDisplay = record.audience.ages[0] ?? "";
  const formattedAges = agesDisplay
    ? t("detailsListAgeRangeText", {
        placeholders: { "@ageRange": agesDisplay }
      })
    : "";

  return generalAudience && formattedAges
    ? `${generalAudience}, ${formattedAges}`
    : generalAudience || formattedAges;
};

export const getRecordNumberOfPages = (record: WorkRecord) =>
  record.numberOfPages ? String(record.numberOfPages) : "";

export const getDetailsListData = ({
  record,
  work,
  t
}: {
  record: WorkRecord | null;
  work: Work;
  t: UseTextFunction;
}): ListData => {
  const shown = record ?? work.bestRepresentation;

  return [
    {
      label: t("detailsListLanguageText"),
      value: getRecordLanguages(shown)
    },
    {
      label: t("detailsListPlayTimeText"),
      // TODO: solve missing playingTime.
      value: ""
    },
    {
      label: t("detailsListEditionText"),
      value: shown.edition ?? ""
    },
    {
      label: t("detailsListOriginalTitleText"),
      value: shown.originalTitles.join(", ")
    },
    {
      label: t("detailsListPublisherText"),
      value: shown.publishers.join(" / ")
    },
    {
      label: t("detailsListFirstEditionYearText"),
      value: work.firstPublishedYear ? String(work.firstPublishedYear) : ""
    },
    {
      label: t("detailsListTypeText"),
      value: shown.materialType
    },
    {
      label: t("detailsListContributorsText"),
      value: getRecordContributors(shown)
    },
    {
      label: t("detailsListScopeText"),
      value: getRecordNumberOfPages(shown)
    },
    {
      label: t("detailsListAudienceText"),
      value: getRecordAudience(shown, t)
    },
    {
      label: t("detailsListPhysicalDescriptionText"),
      value: shown.physicalDescription ?? ""
    },
    {
      label: t("detailsListHostPublicationText"),
      value: shown.hostPublication ?? ""
    }
  ];
};
