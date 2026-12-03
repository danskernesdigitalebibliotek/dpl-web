import {
  getManifestationAudience,
  getManifestationAuthors,
  getManifestationContributors,
  getManifestationEdition,
  getManifestationGenreAndForm,
  getManifestationHostPublication,
  getManifestationIsbn,
  getManifestationLanguages,
  getManifestationNotes,
  getManifestationNumberOfPages,
  getManifestationOriginalTitle,
  getManifestationPhysicalDescription,
  getManifestationPublisher,
  getManifestationSource
} from "../../core/utils/helpers/manifestation-fields";
import { getPrimaryMaterialType } from "../../core/utils/helpers/manifestation-material-type";
import { getWorkFirstEditionYear } from "../../core/utils/helpers/work";
import { UseTextFunction } from "../../core/utils/text";
import { Manifestation, Work } from "../../core/utils/types/entities";

type DetailsRowContext = {
  manifestation: Manifestation;
  work?: Work;
  t: UseTextFunction;
};

type DetailsRow = {
  textKey: string;
  getValue: (context: DetailsRowContext) => string;
};

const detailsRows = {
  type: {
    textKey: "detailsListTypeText",
    getValue: ({ manifestation }) => getPrimaryMaterialType(manifestation) ?? ""
  },
  language: {
    textKey: "detailsListLanguageText",
    getValue: ({ manifestation }) => getManifestationLanguages(manifestation)
  },
  genreAndForm: {
    textKey: "detailsListGenreAndFormText",
    getValue: ({ manifestation }) => getManifestationGenreAndForm(manifestation)
  },
  contributors: {
    textKey: "detailsListContributorsText",
    getValue: ({ manifestation }) => getManifestationContributors(manifestation)
  },
  originalTitle: {
    textKey: "detailsListOriginalTitleText",
    getValue: ({ manifestation }) =>
      getManifestationOriginalTitle(manifestation)
  },
  isbn: {
    textKey: "detailsListIsbnText",
    getValue: ({ manifestation }) => getManifestationIsbn(manifestation)
  },
  edition: {
    textKey: "detailsListEditionText",
    getValue: ({ manifestation }) => getManifestationEdition(manifestation)
  },
  firstEditionYear: {
    textKey: "detailsListFirstEditionYearText",
    getValue: ({ work }) => (work ? getWorkFirstEditionYear(work) : "")
  },
  scope: {
    textKey: "detailsListScopeText",
    getValue: ({ manifestation }) =>
      getManifestationNumberOfPages(manifestation)
  },
  publisher: {
    textKey: "detailsListPublisherText",
    getValue: ({ manifestation }) => getManifestationPublisher(manifestation)
  },
  audience: {
    textKey: "detailsListAudienceText",
    getValue: ({ manifestation, t }) =>
      getManifestationAudience(manifestation, t)
  },
  authors: {
    textKey: "detailsListAuthorsText",
    getValue: ({ manifestation }) => getManifestationAuthors(manifestation)
  },
  physicalDescription: {
    textKey: "detailsListPhysicalDescriptionText",
    getValue: ({ manifestation }) =>
      getManifestationPhysicalDescription(manifestation)
  },
  hostPublication: {
    textKey: "detailsListHostPublicationText",
    getValue: ({ manifestation }) =>
      getManifestationHostPublication(manifestation)
  },
  notes: {
    textKey: "detailsListNotesText",
    getValue: ({ manifestation }) => getManifestationNotes(manifestation)
  },
  source: {
    textKey: "detailsListSourceText",
    getValue: ({ manifestation }) => getManifestationSource(manifestation)
  }
} satisfies Record<string, DetailsRow>;

export type DetailsRowName = keyof typeof detailsRows;

/** The rows of the details disclosure on the material page, in display order. */
export const materialPageDetailsRows: DetailsRowName[] = [
  "language",
  "edition",
  "originalTitle",
  "publisher",
  "firstEditionYear",
  "type",
  "contributors",
  "scope",
  "audience",
  "physicalDescription",
  "hostPublication"
];

/** The rows shown for one edition in the editions list, in display order. */
export const editionDetailsRows: DetailsRowName[] = [
  "type",
  "language",
  "genreAndForm",
  "contributors",
  "originalTitle",
  "isbn",
  "edition",
  "scope",
  "publisher",
  "audience",
  "authors",
  "physicalDescription",
  "notes",
  "source"
];

type DetailsListData = { label: string; value: string }[];

/** Builds the label and value of each named row. */
export const getDetailsListData = (
  rowNames: DetailsRowName[],
  context: DetailsRowContext
): DetailsListData =>
  rowNames.map((rowName) => {
    const { textKey, getValue } = detailsRows[rowName];

    return { label: context.t(textKey), value: getValue(context) };
  });
