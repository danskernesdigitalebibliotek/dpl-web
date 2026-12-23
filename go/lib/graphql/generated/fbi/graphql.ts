import { DocumentTypeDecoration } from '@graphql-typed-document-node/core';
import { useQuery, useSuspenseQuery, UseQueryOptions, UseSuspenseQueryOptions } from '@tanstack/react-query';
import { fetchData } from '@/lib/graphql/fetchers/fbi.fetcher';
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type AccessTypeCodeEnum =
  | 'ONLINE'
  | 'PHYSICAL'
  | 'UNKNOWN';

export type CsHoldingsStatusEnum =
  /** Item is discarded by the branch */
  | 'DISCARDED'
  /** Item is lost by the branch and not available */
  | 'LOST'
  /** Item is not for loan by the branch */
  | 'NOTFORLOAN'
  /** Item is on loan and not available */
  | 'ONLOAN'
  /** Item is on order by the branch */
  | 'ONORDER'
  /** Item is physically available at the branch */
  | 'ONSHELF';

export type ChildOrAdultCodeEnum =
  | 'FOR_ADULTS'
  | 'FOR_CHILDREN';

/** Search Filters */
export type ComplexSearchFiltersInput = {
  /** Id of agency. */
  agencyId?: Array<string> | null | undefined;
  /** Name of the branch. */
  branch?: Array<string> | null | undefined;
  /** BranchId. */
  branchId?: Array<string> | null | undefined;
  /** The circulationrule of the item */
  circulationRule?: Array<string> | null | undefined;
  /** Overall location in library (eg. Voksne). */
  department?: Array<string> | null | undefined;
  /** Date of first accession */
  firstAccessionDate?: string | null | undefined;
  /** The floatgroup of the item */
  floatGroup?: Array<string> | null | undefined;
  /** Id of publishing issue. */
  issueId?: Array<string> | null | undefined;
  /** Local id of the item. */
  itemId?: Array<string> | null | undefined;
  /** The last loan date of the item */
  lastloandate?: string | null | undefined;
  /** The loan restriction of the item, g, a or nothing */
  loanrestriction?: Array<string> | null | undefined;
  /** Where is the book physically located  (eg. skønlitteratur). */
  location?: Array<string> | null | undefined;
  /** The section which the item belongs to */
  section?: Array<string> | null | undefined;
  /** Onloan or OnShelf. */
  status?: Array<CsHoldingsStatusEnum> | null | undefined;
  /** More specific location (eg. Fantasy). */
  sublocation?: Array<string> | null | undefined;
  /** Boolean to denote whether to include or exclude online holdingsitems */
  useOnlineHoldings?: boolean | null | undefined;
};

/** The supported facet fields */
export type FacetFieldEnum =
  | 'ACCESSTYPES'
  | 'AGE'
  | 'CANALWAYSBELOANED'
  | 'CHILDRENORADULTS'
  | 'CREATORS'
  | 'DK5'
  | 'FICTIONALCHARACTERS'
  | 'FICTIONNONFICTION'
  | 'GAMEPLATFORM'
  | 'GENERALAUDIENCE'
  | 'GENREANDFORM'
  | 'LET'
  | 'LIBRARYRECOMMENDATION'
  | 'LIX'
  | 'MAINLANGUAGES'
  | 'MATERIALTYPESGENERAL'
  | 'MATERIALTYPESSPECIFIC'
  | 'SUBJECTS'
  | 'WORKTYPES'
  | 'YEAR';

export type GeneralMaterialTypeCodeEnum =
  | 'ARTICLES'
  | 'AUDIO_BOOKS'
  | 'BOARD_GAMES'
  | 'BOOKS'
  | 'COMICS'
  | 'COMPUTER_GAMES'
  | 'EBOOKS'
  | 'FILMS'
  | 'IMAGE_MATERIALS'
  | 'MUSIC'
  | 'NEWSPAPER_JOURNALS'
  | 'OTHER'
  | 'PODCASTS'
  | 'SHEET_MUSIC'
  | 'TV_SERIES';

export type HoldingsStatusEnum =
  /** Holding is on loan */
  | 'ONLOAN'
  /** Holding is physically available at the branch */
  | 'ONSHELF';

export type IdentifierTypeEnum =
  | 'BARCODE'
  | 'DOI'
  | 'ISBN'
  | 'ISMN'
  | 'ISSN'
  | 'MOVIE'
  | 'MUSIC'
  | 'NOT_SPECIFIED'
  | 'ORDER_NUMBER'
  | 'PUBLIZON'
  | 'UPC'
  | 'URI';

/** Search Filters */
export type SearchFiltersInput = {
  accessTypes?: Array<string> | null | undefined;
  age?: Array<string> | null | undefined;
  ageRange?: Array<string> | null | undefined;
  branchId?: Array<string> | null | undefined;
  canAlwaysBeLoaned?: Array<string> | null | undefined;
  childrenOrAdults?: Array<string> | null | undefined;
  creators?: Array<string> | null | undefined;
  department?: Array<string> | null | undefined;
  dk5?: Array<string> | null | undefined;
  fictionNonfiction?: Array<string> | null | undefined;
  fictionalCharacters?: Array<string> | null | undefined;
  gamePlatform?: Array<string> | null | undefined;
  generalAudience?: Array<string> | null | undefined;
  genreAndForm?: Array<string> | null | undefined;
  letRange?: Array<string> | null | undefined;
  libraryRecommendation?: Array<string> | null | undefined;
  lixRange?: Array<string> | null | undefined;
  location?: Array<string> | null | undefined;
  mainLanguages?: Array<string> | null | undefined;
  materialTypesGeneral?: Array<string> | null | undefined;
  materialTypesSpecific?: Array<string> | null | undefined;
  status?: Array<HoldingsStatusEnum> | null | undefined;
  subjects?: Array<string> | null | undefined;
  sublocation?: Array<string> | null | undefined;
  workTypes?: Array<string> | null | undefined;
  year?: Array<string> | null | undefined;
};

/** The supported fields to query */
export type SearchQueryInput = {
  /**
   * Search for title, creator, subject or a combination.
   * This is typically used where a single search box is desired.
   */
  all?: string | null | undefined;
  /** Search for creator */
  creator?: string | null | undefined;
  /** Search for specific subject */
  subject?: string | null | undefined;
  /** Search for specific title */
  title?: string | null | undefined;
};

export type SearchFacetFragment = { name: string, values: Array<{ key: string, term: string, score: number | null }> };

export type ManifestationCoverFragment = { pid: string, cover: { thumbnail: string | null, xSmall: { url: string | null, width: number | null, height: number | null } | null, small: { url: string | null, width: number | null, height: number | null } | null, medium: { url: string | null, width: number | null, height: number | null } | null, large: { url: string | null, width: number | null, height: number | null } | null } };

export type CoverImagesFragment = { thumbnail: string | null, xSmall: { url: string | null, width: number | null, height: number | null } | null, small: { url: string | null, width: number | null, height: number | null } | null, medium: { url: string | null, width: number | null, height: number | null } | null, large: { url: string | null, width: number | null, height: number | null } | null };

export type ManifestationIdentifiersFragment = { pid: string, identifiers: Array<{ type: IdentifierTypeEnum, value: string }> };

export type ManifestationAccessFragment = { accessTypes: Array<{ code: AccessTypeCodeEnum, display: string }>, access: Array<
    | { __typename: 'AccessUrl', origin: string, url: string, loginRequired: boolean }
    | { __typename: 'DigitalArticleService', issn: string }
    | { __typename: 'Ereol', origin: string, url: string, canAlwaysBeLoaned: boolean }
    | { __typename: 'InfomediaService' }
    | { __typename: 'InterLibraryLoan', loanIsPossible: boolean }
    | { __typename: 'Publizon' }
    | { __typename: 'RetrieverService', id: string }
  > };

export type ManifestationTitlesFragment = { titles: { identifyingAddition: string | null, full: Array<string>, main: Array<string> } };

export type ManifestationLanguagesFragment = { languages: { main: Array<{ display: string, iso639Set1: string }> | null } | null };

export type ManifestationDescriptionFragment = { audience: { ages: Array<{ display: string }> } | null, series: Array<{ numberInSeries: string | null, title: string }>, subjects: { all: Array<{ display: string }> } };

export type ManifestationDetailsFragment = { genreAndForm: Array<string>, publisher: Array<string>, contributorsFromDescription: Array<string>, physicalDescription: { summaryFull: string | null, numberOfPages: number | null } | null, dateFirstEdition: { display: string } | null, edition: { edition: string | null, summary: string, publicationYear: { display: string, year: number | null } | null } | null, contributors: Array<{ display: string, roles: Array<{ function: { singular: string } }> }> };

export type ManifestationMaterialTypesFragment = { materialTypes: Array<{ materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum, display: string }, materialTypeSpecific: { code: string, display: string } }> };

export type ManifestationSearchPageTeaserFragment = { pid: string, genreAndForm: Array<string>, publisher: Array<string>, contributorsFromDescription: Array<string>, accessTypes: Array<{ code: AccessTypeCodeEnum, display: string }>, access: Array<
    | { __typename: 'AccessUrl', origin: string, url: string, loginRequired: boolean }
    | { __typename: 'DigitalArticleService', issn: string }
    | { __typename: 'Ereol', origin: string, url: string, canAlwaysBeLoaned: boolean }
    | { __typename: 'InfomediaService' }
    | { __typename: 'InterLibraryLoan', loanIsPossible: boolean }
    | { __typename: 'Publizon' }
    | { __typename: 'RetrieverService', id: string }
  >, materialTypes: Array<{ materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum, display: string }, materialTypeSpecific: { code: string, display: string } }>, identifiers: Array<{ type: IdentifierTypeEnum, value: string }>, cover: { thumbnail: string | null, xSmall: { url: string | null, width: number | null, height: number | null } | null, small: { url: string | null, width: number | null, height: number | null } | null, medium: { url: string | null, width: number | null, height: number | null } | null, large: { url: string | null, width: number | null, height: number | null } | null }, physicalDescription: { summaryFull: string | null, numberOfPages: number | null } | null, dateFirstEdition: { display: string } | null, edition: { edition: string | null, summary: string, publicationYear: { display: string, year: number | null } | null } | null, contributors: Array<{ display: string, roles: Array<{ function: { singular: string } }> }>, titles: { identifyingAddition: string | null, full: Array<string>, main: Array<string> } };

export type ManifestationWorkPageFragment = { pid: string, genreAndForm: Array<string>, publisher: Array<string>, contributorsFromDescription: Array<string>, materialTypes: Array<{ materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum, display: string }, materialTypeSpecific: { code: string, display: string } }>, identifiers: Array<{ type: IdentifierTypeEnum, value: string }>, cover: { thumbnail: string | null, xSmall: { url: string | null, width: number | null, height: number | null } | null, small: { url: string | null, width: number | null, height: number | null } | null, medium: { url: string | null, width: number | null, height: number | null } | null, large: { url: string | null, width: number | null, height: number | null } | null }, accessTypes: Array<{ code: AccessTypeCodeEnum, display: string }>, access: Array<
    | { __typename: 'AccessUrl', origin: string, url: string, loginRequired: boolean }
    | { __typename: 'DigitalArticleService', issn: string }
    | { __typename: 'Ereol', origin: string, url: string, canAlwaysBeLoaned: boolean }
    | { __typename: 'InfomediaService' }
    | { __typename: 'InterLibraryLoan', loanIsPossible: boolean }
    | { __typename: 'Publizon' }
    | { __typename: 'RetrieverService', id: string }
  >, titles: { identifyingAddition: string | null, full: Array<string>, main: Array<string> }, languages: { main: Array<{ display: string, iso639Set1: string }> | null } | null, audience: { ages: Array<{ display: string }> } | null, series: Array<{ numberInSeries: string | null, title: string }>, subjects: { all: Array<{ display: string }> }, physicalDescription: { summaryFull: string | null, numberOfPages: number | null } | null, dateFirstEdition: { display: string } | null, edition: { edition: string | null, summary: string, publicationYear: { display: string, year: number | null } | null } | null, contributors: Array<{ display: string, roles: Array<{ function: { singular: string } }> }> };

export type WorkAccessFragment = { workId: string, manifestations: { all: Array<{ accessTypes: Array<{ code: AccessTypeCodeEnum, display: string }>, access: Array<
        | { __typename: 'AccessUrl', origin: string, url: string, loginRequired: boolean }
        | { __typename: 'DigitalArticleService', issn: string }
        | { __typename: 'Ereol', origin: string, url: string, canAlwaysBeLoaned: boolean }
        | { __typename: 'InfomediaService' }
        | { __typename: 'InterLibraryLoan', loanIsPossible: boolean }
        | { __typename: 'Publizon' }
        | { __typename: 'RetrieverService', id: string }
      > }> } };

export type WorkMaterialTypesFragment = { materialTypes: Array<{ materialTypeGeneral: { display: string, code: GeneralMaterialTypeCodeEnum }, materialTypeSpecific: { display: string, code: string } }> };

export type WorkTitlesFragment = { titles: { full: Array<string>, original: Array<string> | null } };

export type WorkCreatorsFragment = { creators: Array<
    | { __typename: 'Corporation', display: string }
    | { __typename: 'Person', display: string }
  > };

export type WorkPublicationYearFragment = { workYear: { display: string } | null };

export type WorkDescriptionFragment = { abstract: Array<string> | null };

export type WorkTeaserSearchPageFragment = { workId: string, manifestations: { all: Array<{ pid: string, genreAndForm: Array<string>, publisher: Array<string>, contributorsFromDescription: Array<string>, accessTypes: Array<{ code: AccessTypeCodeEnum, display: string }>, access: Array<
        | { __typename: 'AccessUrl', origin: string, url: string, loginRequired: boolean }
        | { __typename: 'DigitalArticleService', issn: string }
        | { __typename: 'Ereol', origin: string, url: string, canAlwaysBeLoaned: boolean }
        | { __typename: 'InfomediaService' }
        | { __typename: 'InterLibraryLoan', loanIsPossible: boolean }
        | { __typename: 'Publizon' }
        | { __typename: 'RetrieverService', id: string }
      >, materialTypes: Array<{ materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum, display: string }, materialTypeSpecific: { code: string, display: string } }>, identifiers: Array<{ type: IdentifierTypeEnum, value: string }>, cover: { thumbnail: string | null, xSmall: { url: string | null, width: number | null, height: number | null } | null, small: { url: string | null, width: number | null, height: number | null } | null, medium: { url: string | null, width: number | null, height: number | null } | null, large: { url: string | null, width: number | null, height: number | null } | null }, physicalDescription: { summaryFull: string | null, numberOfPages: number | null } | null, dateFirstEdition: { display: string } | null, edition: { edition: string | null, summary: string, publicationYear: { display: string, year: number | null } | null } | null, contributors: Array<{ display: string, roles: Array<{ function: { singular: string } }> }>, titles: { identifyingAddition: string | null, full: Array<string>, main: Array<string> } }>, bestRepresentation: { pid: string, genreAndForm: Array<string>, publisher: Array<string>, contributorsFromDescription: Array<string>, accessTypes: Array<{ code: AccessTypeCodeEnum, display: string }>, access: Array<
        | { __typename: 'AccessUrl', origin: string, url: string, loginRequired: boolean }
        | { __typename: 'DigitalArticleService', issn: string }
        | { __typename: 'Ereol', origin: string, url: string, canAlwaysBeLoaned: boolean }
        | { __typename: 'InfomediaService' }
        | { __typename: 'InterLibraryLoan', loanIsPossible: boolean }
        | { __typename: 'Publizon' }
        | { __typename: 'RetrieverService', id: string }
      >, materialTypes: Array<{ materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum, display: string }, materialTypeSpecific: { code: string, display: string } }>, identifiers: Array<{ type: IdentifierTypeEnum, value: string }>, cover: { thumbnail: string | null, xSmall: { url: string | null, width: number | null, height: number | null } | null, small: { url: string | null, width: number | null, height: number | null } | null, medium: { url: string | null, width: number | null, height: number | null } | null, large: { url: string | null, width: number | null, height: number | null } | null }, physicalDescription: { summaryFull: string | null, numberOfPages: number | null } | null, dateFirstEdition: { display: string } | null, edition: { edition: string | null, summary: string, publicationYear: { display: string, year: number | null } | null } | null, contributors: Array<{ display: string, roles: Array<{ function: { singular: string } }> }>, titles: { identifyingAddition: string | null, full: Array<string>, main: Array<string> } } }, titles: { full: Array<string>, original: Array<string> | null }, creators: Array<
    | { __typename: 'Corporation', display: string }
    | { __typename: 'Person', display: string }
  >, materialTypes: Array<{ materialTypeGeneral: { display: string, code: GeneralMaterialTypeCodeEnum }, materialTypeSpecific: { display: string, code: string } }>, workYear: { display: string } | null };

export type WorkFullWorkPageFragment = { workId: string, abstract: Array<string> | null, manifestations: { all: Array<{ pid: string, genreAndForm: Array<string>, publisher: Array<string>, contributorsFromDescription: Array<string>, materialTypes: Array<{ materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum, display: string }, materialTypeSpecific: { code: string, display: string } }>, identifiers: Array<{ type: IdentifierTypeEnum, value: string }>, cover: { thumbnail: string | null, xSmall: { url: string | null, width: number | null, height: number | null } | null, small: { url: string | null, width: number | null, height: number | null } | null, medium: { url: string | null, width: number | null, height: number | null } | null, large: { url: string | null, width: number | null, height: number | null } | null }, accessTypes: Array<{ code: AccessTypeCodeEnum, display: string }>, access: Array<
        | { __typename: 'AccessUrl', origin: string, url: string, loginRequired: boolean }
        | { __typename: 'DigitalArticleService', issn: string }
        | { __typename: 'Ereol', origin: string, url: string, canAlwaysBeLoaned: boolean }
        | { __typename: 'InfomediaService' }
        | { __typename: 'InterLibraryLoan', loanIsPossible: boolean }
        | { __typename: 'Publizon' }
        | { __typename: 'RetrieverService', id: string }
      >, titles: { identifyingAddition: string | null, full: Array<string>, main: Array<string> }, languages: { main: Array<{ display: string, iso639Set1: string }> | null } | null, audience: { ages: Array<{ display: string }> } | null, series: Array<{ numberInSeries: string | null, title: string }>, subjects: { all: Array<{ display: string }> }, physicalDescription: { summaryFull: string | null, numberOfPages: number | null } | null, dateFirstEdition: { display: string } | null, edition: { edition: string | null, summary: string, publicationYear: { display: string, year: number | null } | null } | null, contributors: Array<{ display: string, roles: Array<{ function: { singular: string } }> }> }>, bestRepresentation: { pid: string, genreAndForm: Array<string>, publisher: Array<string>, contributorsFromDescription: Array<string>, materialTypes: Array<{ materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum, display: string }, materialTypeSpecific: { code: string, display: string } }>, identifiers: Array<{ type: IdentifierTypeEnum, value: string }>, cover: { thumbnail: string | null, xSmall: { url: string | null, width: number | null, height: number | null } | null, small: { url: string | null, width: number | null, height: number | null } | null, medium: { url: string | null, width: number | null, height: number | null } | null, large: { url: string | null, width: number | null, height: number | null } | null }, accessTypes: Array<{ code: AccessTypeCodeEnum, display: string }>, access: Array<
        | { __typename: 'AccessUrl', origin: string, url: string, loginRequired: boolean }
        | { __typename: 'DigitalArticleService', issn: string }
        | { __typename: 'Ereol', origin: string, url: string, canAlwaysBeLoaned: boolean }
        | { __typename: 'InfomediaService' }
        | { __typename: 'InterLibraryLoan', loanIsPossible: boolean }
        | { __typename: 'Publizon' }
        | { __typename: 'RetrieverService', id: string }
      >, titles: { identifyingAddition: string | null, full: Array<string>, main: Array<string> }, languages: { main: Array<{ display: string, iso639Set1: string }> | null } | null, audience: { ages: Array<{ display: string }> } | null, series: Array<{ numberInSeries: string | null, title: string }>, subjects: { all: Array<{ display: string }> }, physicalDescription: { summaryFull: string | null, numberOfPages: number | null } | null, dateFirstEdition: { display: string } | null, edition: { edition: string | null, summary: string, publicationYear: { display: string, year: number | null } | null } | null, contributors: Array<{ display: string, roles: Array<{ function: { singular: string } }> }> } }, titles: { full: Array<string>, original: Array<string> | null }, creators: Array<
    | { __typename: 'Corporation', display: string }
    | { __typename: 'Person', display: string }
  >, materialTypes: Array<{ materialTypeGeneral: { display: string, code: GeneralMaterialTypeCodeEnum }, materialTypeSpecific: { display: string, code: string } }>, workYear: { display: string } | null };

export type ComplexSearchForBookQuizQueryVariables = Exact<{
  cql: string;
  limit: unknown;
}>;


export type ComplexSearchForBookQuizQuery = { complexSearch: { works: Array<{ workId: string, manifestations: { all: Array<{ pid: string, genreAndForm: Array<string>, publisher: Array<string>, contributorsFromDescription: Array<string>, audience: { ages: Array<{ begin: number | null, end: number | null }> } | null, accessTypes: Array<{ code: AccessTypeCodeEnum, display: string }>, access: Array<
            | { __typename: 'AccessUrl', origin: string, url: string, loginRequired: boolean }
            | { __typename: 'DigitalArticleService', issn: string }
            | { __typename: 'Ereol', origin: string, url: string, canAlwaysBeLoaned: boolean }
            | { __typename: 'InfomediaService' }
            | { __typename: 'InterLibraryLoan', loanIsPossible: boolean }
            | { __typename: 'Publizon' }
            | { __typename: 'RetrieverService', id: string }
          >, materialTypes: Array<{ materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum, display: string }, materialTypeSpecific: { code: string, display: string } }>, identifiers: Array<{ type: IdentifierTypeEnum, value: string }>, cover: { thumbnail: string | null, xSmall: { url: string | null, width: number | null, height: number | null } | null, small: { url: string | null, width: number | null, height: number | null } | null, medium: { url: string | null, width: number | null, height: number | null } | null, large: { url: string | null, width: number | null, height: number | null } | null }, physicalDescription: { summaryFull: string | null, numberOfPages: number | null } | null, dateFirstEdition: { display: string } | null, edition: { edition: string | null, summary: string, publicationYear: { display: string, year: number | null } | null } | null, contributors: Array<{ display: string, roles: Array<{ function: { singular: string } }> }>, titles: { identifyingAddition: string | null, full: Array<string>, main: Array<string> } }>, bestRepresentation: { pid: string, genreAndForm: Array<string>, publisher: Array<string>, contributorsFromDescription: Array<string>, accessTypes: Array<{ code: AccessTypeCodeEnum, display: string }>, access: Array<
            | { __typename: 'AccessUrl', origin: string, url: string, loginRequired: boolean }
            | { __typename: 'DigitalArticleService', issn: string }
            | { __typename: 'Ereol', origin: string, url: string, canAlwaysBeLoaned: boolean }
            | { __typename: 'InfomediaService' }
            | { __typename: 'InterLibraryLoan', loanIsPossible: boolean }
            | { __typename: 'Publizon' }
            | { __typename: 'RetrieverService', id: string }
          >, materialTypes: Array<{ materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum, display: string }, materialTypeSpecific: { code: string, display: string } }>, identifiers: Array<{ type: IdentifierTypeEnum, value: string }>, cover: { thumbnail: string | null, xSmall: { url: string | null, width: number | null, height: number | null } | null, small: { url: string | null, width: number | null, height: number | null } | null, medium: { url: string | null, width: number | null, height: number | null } | null, large: { url: string | null, width: number | null, height: number | null } | null }, physicalDescription: { summaryFull: string | null, numberOfPages: number | null } | null, dateFirstEdition: { display: string } | null, edition: { edition: string | null, summary: string, publicationYear: { display: string, year: number | null } | null } | null, contributors: Array<{ display: string, roles: Array<{ function: { singular: string } }> }>, titles: { identifyingAddition: string | null, full: Array<string>, main: Array<string> } } }, titles: { full: Array<string>, original: Array<string> | null }, creators: Array<
        | { __typename: 'Corporation', display: string }
        | { __typename: 'Person', display: string }
      >, materialTypes: Array<{ materialTypeGeneral: { display: string, code: GeneralMaterialTypeCodeEnum }, materialTypeSpecific: { display: string, code: string } }>, workYear: { display: string } | null }> } };

export type SearchWithPaginationQueryVariables = Exact<{
  q: SearchQueryInput;
  offset: number;
  limit: unknown;
  filters?: SearchFiltersInput | null | undefined;
}>;


export type SearchWithPaginationQuery = { search: { hitcount: number, works: Array<{ workId: string, manifestations: { all: Array<{ pid: string, genreAndForm: Array<string>, publisher: Array<string>, contributorsFromDescription: Array<string>, accessTypes: Array<{ code: AccessTypeCodeEnum, display: string }>, access: Array<
            | { __typename: 'AccessUrl', origin: string, url: string, loginRequired: boolean }
            | { __typename: 'DigitalArticleService', issn: string }
            | { __typename: 'Ereol', origin: string, url: string, canAlwaysBeLoaned: boolean }
            | { __typename: 'InfomediaService' }
            | { __typename: 'InterLibraryLoan', loanIsPossible: boolean }
            | { __typename: 'Publizon' }
            | { __typename: 'RetrieverService', id: string }
          >, materialTypes: Array<{ materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum, display: string }, materialTypeSpecific: { code: string, display: string } }>, identifiers: Array<{ type: IdentifierTypeEnum, value: string }>, cover: { thumbnail: string | null, xSmall: { url: string | null, width: number | null, height: number | null } | null, small: { url: string | null, width: number | null, height: number | null } | null, medium: { url: string | null, width: number | null, height: number | null } | null, large: { url: string | null, width: number | null, height: number | null } | null }, physicalDescription: { summaryFull: string | null, numberOfPages: number | null } | null, dateFirstEdition: { display: string } | null, edition: { edition: string | null, summary: string, publicationYear: { display: string, year: number | null } | null } | null, contributors: Array<{ display: string, roles: Array<{ function: { singular: string } }> }>, titles: { identifyingAddition: string | null, full: Array<string>, main: Array<string> } }>, bestRepresentation: { pid: string, genreAndForm: Array<string>, publisher: Array<string>, contributorsFromDescription: Array<string>, accessTypes: Array<{ code: AccessTypeCodeEnum, display: string }>, access: Array<
            | { __typename: 'AccessUrl', origin: string, url: string, loginRequired: boolean }
            | { __typename: 'DigitalArticleService', issn: string }
            | { __typename: 'Ereol', origin: string, url: string, canAlwaysBeLoaned: boolean }
            | { __typename: 'InfomediaService' }
            | { __typename: 'InterLibraryLoan', loanIsPossible: boolean }
            | { __typename: 'Publizon' }
            | { __typename: 'RetrieverService', id: string }
          >, materialTypes: Array<{ materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum, display: string }, materialTypeSpecific: { code: string, display: string } }>, identifiers: Array<{ type: IdentifierTypeEnum, value: string }>, cover: { thumbnail: string | null, xSmall: { url: string | null, width: number | null, height: number | null } | null, small: { url: string | null, width: number | null, height: number | null } | null, medium: { url: string | null, width: number | null, height: number | null } | null, large: { url: string | null, width: number | null, height: number | null } | null }, physicalDescription: { summaryFull: string | null, numberOfPages: number | null } | null, dateFirstEdition: { display: string } | null, edition: { edition: string | null, summary: string, publicationYear: { display: string, year: number | null } | null } | null, contributors: Array<{ display: string, roles: Array<{ function: { singular: string } }> }>, titles: { identifyingAddition: string | null, full: Array<string>, main: Array<string> } } }, titles: { full: Array<string>, original: Array<string> | null }, creators: Array<
        | { __typename: 'Corporation', display: string }
        | { __typename: 'Person', display: string }
      >, materialTypes: Array<{ materialTypeGeneral: { display: string, code: GeneralMaterialTypeCodeEnum }, materialTypeSpecific: { display: string, code: string } }>, workYear: { display: string } | null }> } };

export type SearchFacetsQueryVariables = Exact<{
  q: SearchQueryInput;
  facets: Array<FacetFieldEnum> | FacetFieldEnum;
  facetLimit: number;
  filters?: SearchFiltersInput | null | undefined;
}>;


export type SearchFacetsQuery = { search: { facets: Array<{ name: string, values: Array<{ key: string, term: string, score: number | null }> }> } };

export type ComplexSearchForWorkTeaserQueryVariables = Exact<{
  cql: string;
  offset: number;
  limit: unknown;
  filters: ComplexSearchFiltersInput;
}>;


export type ComplexSearchForWorkTeaserQuery = { complexSearch: { hitcount: number, works: Array<{ workId: string, manifestations: { all: Array<{ pid: string, genreAndForm: Array<string>, publisher: Array<string>, contributorsFromDescription: Array<string>, accessTypes: Array<{ code: AccessTypeCodeEnum, display: string }>, access: Array<
            | { __typename: 'AccessUrl', origin: string, url: string, loginRequired: boolean }
            | { __typename: 'DigitalArticleService', issn: string }
            | { __typename: 'Ereol', origin: string, url: string, canAlwaysBeLoaned: boolean }
            | { __typename: 'InfomediaService' }
            | { __typename: 'InterLibraryLoan', loanIsPossible: boolean }
            | { __typename: 'Publizon' }
            | { __typename: 'RetrieverService', id: string }
          >, materialTypes: Array<{ materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum, display: string }, materialTypeSpecific: { code: string, display: string } }>, identifiers: Array<{ type: IdentifierTypeEnum, value: string }>, cover: { thumbnail: string | null, xSmall: { url: string | null, width: number | null, height: number | null } | null, small: { url: string | null, width: number | null, height: number | null } | null, medium: { url: string | null, width: number | null, height: number | null } | null, large: { url: string | null, width: number | null, height: number | null } | null }, physicalDescription: { summaryFull: string | null, numberOfPages: number | null } | null, dateFirstEdition: { display: string } | null, edition: { edition: string | null, summary: string, publicationYear: { display: string, year: number | null } | null } | null, contributors: Array<{ display: string, roles: Array<{ function: { singular: string } }> }>, titles: { identifyingAddition: string | null, full: Array<string>, main: Array<string> } }>, bestRepresentation: { pid: string, genreAndForm: Array<string>, publisher: Array<string>, contributorsFromDescription: Array<string>, accessTypes: Array<{ code: AccessTypeCodeEnum, display: string }>, access: Array<
            | { __typename: 'AccessUrl', origin: string, url: string, loginRequired: boolean }
            | { __typename: 'DigitalArticleService', issn: string }
            | { __typename: 'Ereol', origin: string, url: string, canAlwaysBeLoaned: boolean }
            | { __typename: 'InfomediaService' }
            | { __typename: 'InterLibraryLoan', loanIsPossible: boolean }
            | { __typename: 'Publizon' }
            | { __typename: 'RetrieverService', id: string }
          >, materialTypes: Array<{ materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum, display: string }, materialTypeSpecific: { code: string, display: string } }>, identifiers: Array<{ type: IdentifierTypeEnum, value: string }>, cover: { thumbnail: string | null, xSmall: { url: string | null, width: number | null, height: number | null } | null, small: { url: string | null, width: number | null, height: number | null } | null, medium: { url: string | null, width: number | null, height: number | null } | null, large: { url: string | null, width: number | null, height: number | null } | null }, physicalDescription: { summaryFull: string | null, numberOfPages: number | null } | null, dateFirstEdition: { display: string } | null, edition: { edition: string | null, summary: string, publicationYear: { display: string, year: number | null } | null } | null, contributors: Array<{ display: string, roles: Array<{ function: { singular: string } }> }>, titles: { identifyingAddition: string | null, full: Array<string>, main: Array<string> } } }, titles: { full: Array<string>, original: Array<string> | null }, creators: Array<
        | { __typename: 'Corporation', display: string }
        | { __typename: 'Person', display: string }
      >, materialTypes: Array<{ materialTypeGeneral: { display: string, code: GeneralMaterialTypeCodeEnum }, materialTypeSpecific: { display: string, code: string } }>, workYear: { display: string } | null }> } };

export type GetManifestationsByFaustQueryVariables = Exact<{
  faust: Array<string> | string;
}>;


export type GetManifestationsByFaustQuery = { manifestations: Array<{ pid: string, audience: { childrenOrAdults: Array<{ code: ChildOrAdultCodeEnum }> } | null, ownerWork: { workId: string, manifestations: { all: Array<{ pid: string, genreAndForm: Array<string>, publisher: Array<string>, contributorsFromDescription: Array<string>, accessTypes: Array<{ code: AccessTypeCodeEnum, display: string }>, access: Array<
            | { __typename: 'AccessUrl', origin: string, url: string, loginRequired: boolean }
            | { __typename: 'DigitalArticleService', issn: string }
            | { __typename: 'Ereol', origin: string, url: string, canAlwaysBeLoaned: boolean }
            | { __typename: 'InfomediaService' }
            | { __typename: 'InterLibraryLoan', loanIsPossible: boolean }
            | { __typename: 'Publizon' }
            | { __typename: 'RetrieverService', id: string }
          >, materialTypes: Array<{ materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum, display: string }, materialTypeSpecific: { code: string, display: string } }>, identifiers: Array<{ type: IdentifierTypeEnum, value: string }>, cover: { thumbnail: string | null, xSmall: { url: string | null, width: number | null, height: number | null } | null, small: { url: string | null, width: number | null, height: number | null } | null, medium: { url: string | null, width: number | null, height: number | null } | null, large: { url: string | null, width: number | null, height: number | null } | null }, physicalDescription: { summaryFull: string | null, numberOfPages: number | null } | null, dateFirstEdition: { display: string } | null, edition: { edition: string | null, summary: string, publicationYear: { display: string, year: number | null } | null } | null, contributors: Array<{ display: string, roles: Array<{ function: { singular: string } }> }>, titles: { identifyingAddition: string | null, full: Array<string>, main: Array<string> } }>, bestRepresentation: { pid: string, genreAndForm: Array<string>, publisher: Array<string>, contributorsFromDescription: Array<string>, accessTypes: Array<{ code: AccessTypeCodeEnum, display: string }>, access: Array<
            | { __typename: 'AccessUrl', origin: string, url: string, loginRequired: boolean }
            | { __typename: 'DigitalArticleService', issn: string }
            | { __typename: 'Ereol', origin: string, url: string, canAlwaysBeLoaned: boolean }
            | { __typename: 'InfomediaService' }
            | { __typename: 'InterLibraryLoan', loanIsPossible: boolean }
            | { __typename: 'Publizon' }
            | { __typename: 'RetrieverService', id: string }
          >, materialTypes: Array<{ materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum, display: string }, materialTypeSpecific: { code: string, display: string } }>, identifiers: Array<{ type: IdentifierTypeEnum, value: string }>, cover: { thumbnail: string | null, xSmall: { url: string | null, width: number | null, height: number | null } | null, small: { url: string | null, width: number | null, height: number | null } | null, medium: { url: string | null, width: number | null, height: number | null } | null, large: { url: string | null, width: number | null, height: number | null } | null }, physicalDescription: { summaryFull: string | null, numberOfPages: number | null } | null, dateFirstEdition: { display: string } | null, edition: { edition: string | null, summary: string, publicationYear: { display: string, year: number | null } | null } | null, contributors: Array<{ display: string, roles: Array<{ function: { singular: string } }> }>, titles: { identifyingAddition: string | null, full: Array<string>, main: Array<string> } } }, titles: { full: Array<string>, original: Array<string> | null }, creators: Array<
        | { __typename: 'Corporation', display: string }
        | { __typename: 'Person', display: string }
      >, materialTypes: Array<{ materialTypeGeneral: { display: string, code: GeneralMaterialTypeCodeEnum }, materialTypeSpecific: { display: string, code: string } }>, workYear: { display: string } | null } } | null> };

export type GetMaterialQueryVariables = Exact<{
  wid: string;
}>;


export type GetMaterialQuery = { work: { workId: string, abstract: Array<string> | null, manifestations: { all: Array<{ pid: string, genreAndForm: Array<string>, publisher: Array<string>, contributorsFromDescription: Array<string>, materialTypes: Array<{ materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum, display: string }, materialTypeSpecific: { code: string, display: string } }>, identifiers: Array<{ type: IdentifierTypeEnum, value: string }>, cover: { thumbnail: string | null, xSmall: { url: string | null, width: number | null, height: number | null } | null, small: { url: string | null, width: number | null, height: number | null } | null, medium: { url: string | null, width: number | null, height: number | null } | null, large: { url: string | null, width: number | null, height: number | null } | null }, accessTypes: Array<{ code: AccessTypeCodeEnum, display: string }>, access: Array<
          | { __typename: 'AccessUrl', origin: string, url: string, loginRequired: boolean }
          | { __typename: 'DigitalArticleService', issn: string }
          | { __typename: 'Ereol', origin: string, url: string, canAlwaysBeLoaned: boolean }
          | { __typename: 'InfomediaService' }
          | { __typename: 'InterLibraryLoan', loanIsPossible: boolean }
          | { __typename: 'Publizon' }
          | { __typename: 'RetrieverService', id: string }
        >, titles: { identifyingAddition: string | null, full: Array<string>, main: Array<string> }, languages: { main: Array<{ display: string, iso639Set1: string }> | null } | null, audience: { ages: Array<{ display: string }> } | null, series: Array<{ numberInSeries: string | null, title: string }>, subjects: { all: Array<{ display: string }> }, physicalDescription: { summaryFull: string | null, numberOfPages: number | null } | null, dateFirstEdition: { display: string } | null, edition: { edition: string | null, summary: string, publicationYear: { display: string, year: number | null } | null } | null, contributors: Array<{ display: string, roles: Array<{ function: { singular: string } }> }> }>, bestRepresentation: { pid: string, genreAndForm: Array<string>, publisher: Array<string>, contributorsFromDescription: Array<string>, materialTypes: Array<{ materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum, display: string }, materialTypeSpecific: { code: string, display: string } }>, identifiers: Array<{ type: IdentifierTypeEnum, value: string }>, cover: { thumbnail: string | null, xSmall: { url: string | null, width: number | null, height: number | null } | null, small: { url: string | null, width: number | null, height: number | null } | null, medium: { url: string | null, width: number | null, height: number | null } | null, large: { url: string | null, width: number | null, height: number | null } | null }, accessTypes: Array<{ code: AccessTypeCodeEnum, display: string }>, access: Array<
          | { __typename: 'AccessUrl', origin: string, url: string, loginRequired: boolean }
          | { __typename: 'DigitalArticleService', issn: string }
          | { __typename: 'Ereol', origin: string, url: string, canAlwaysBeLoaned: boolean }
          | { __typename: 'InfomediaService' }
          | { __typename: 'InterLibraryLoan', loanIsPossible: boolean }
          | { __typename: 'Publizon' }
          | { __typename: 'RetrieverService', id: string }
        >, titles: { identifyingAddition: string | null, full: Array<string>, main: Array<string> }, languages: { main: Array<{ display: string, iso639Set1: string }> | null } | null, audience: { ages: Array<{ display: string }> } | null, series: Array<{ numberInSeries: string | null, title: string }>, subjects: { all: Array<{ display: string }> }, physicalDescription: { summaryFull: string | null, numberOfPages: number | null } | null, dateFirstEdition: { display: string } | null, edition: { edition: string | null, summary: string, publicationYear: { display: string, year: number | null } | null } | null, contributors: Array<{ display: string, roles: Array<{ function: { singular: string } }> }> } }, titles: { full: Array<string>, original: Array<string> | null }, creators: Array<
      | { __typename: 'Corporation', display: string }
      | { __typename: 'Person', display: string }
    >, materialTypes: Array<{ materialTypeGeneral: { display: string, code: GeneralMaterialTypeCodeEnum }, materialTypeSpecific: { display: string, code: string } }>, workYear: { display: string } | null } | null };


export class TypedDocumentString<TResult, TVariables>
  extends String
  implements DocumentTypeDecoration<TResult, TVariables>
{
  __apiType?: NonNullable<DocumentTypeDecoration<TResult, TVariables>['__apiType']>;
  private value: string;
  public __meta__?: Record<string, any> | undefined;

  constructor(value: string, __meta__?: Record<string, any> | undefined) {
    super(value);
    this.value = value;
    this.__meta__ = __meta__;
  }

  override toString(): string & DocumentTypeDecoration<TResult, TVariables> {
    return this.value;
  }
}
export const SearchFacetFragmentDoc = new TypedDocumentString(`
    fragment SearchFacet on FacetResult {
  name
  values(limit: $facetLimit) {
    key
    term
    score
  }
}
    `, {"fragmentName":"SearchFacet"});
export const ManifestationAccessFragmentDoc = new TypedDocumentString(`
    fragment ManifestationAccess on Manifestation {
  accessTypes {
    code
    display
  }
  access {
    __typename
    ... on AccessUrl {
      origin
      url
      loginRequired
    }
    ... on RetrieverService {
      id
    }
    ... on InterLibraryLoan {
      loanIsPossible
    }
    ... on Ereol {
      origin
      url
      canAlwaysBeLoaned
    }
    ... on DigitalArticleService {
      issn
    }
  }
}
    `, {"fragmentName":"ManifestationAccess"});
export const WorkAccessFragmentDoc = new TypedDocumentString(`
    fragment WorkAccess on Work {
  workId
  manifestations {
    all {
      ...ManifestationAccess
    }
  }
}
    fragment ManifestationAccess on Manifestation {
  accessTypes {
    code
    display
  }
  access {
    __typename
    ... on AccessUrl {
      origin
      url
      loginRequired
    }
    ... on RetrieverService {
      id
    }
    ... on InterLibraryLoan {
      loanIsPossible
    }
    ... on Ereol {
      origin
      url
      canAlwaysBeLoaned
    }
    ... on DigitalArticleService {
      issn
    }
  }
}`, {"fragmentName":"WorkAccess"});
export const WorkTitlesFragmentDoc = new TypedDocumentString(`
    fragment WorkTitles on Work {
  titles {
    full
    original
  }
}
    `, {"fragmentName":"WorkTitles"});
export const WorkCreatorsFragmentDoc = new TypedDocumentString(`
    fragment WorkCreators on Work {
  creators {
    display
    __typename
  }
}
    `, {"fragmentName":"WorkCreators"});
export const WorkMaterialTypesFragmentDoc = new TypedDocumentString(`
    fragment WorkMaterialTypes on Work {
  materialTypes {
    materialTypeGeneral {
      display
      code
    }
    materialTypeSpecific {
      display
      code
    }
  }
}
    `, {"fragmentName":"WorkMaterialTypes"});
export const WorkPublicationYearFragmentDoc = new TypedDocumentString(`
    fragment WorkPublicationYear on Work {
  workYear {
    display
  }
}
    `, {"fragmentName":"WorkPublicationYear"});
export const ManifestationMaterialTypesFragmentDoc = new TypedDocumentString(`
    fragment ManifestationMaterialTypes on Manifestation {
  materialTypes {
    materialTypeGeneral {
      code
      display
    }
    materialTypeSpecific {
      code
      display
    }
  }
}
    `, {"fragmentName":"ManifestationMaterialTypes"});
export const ManifestationIdentifiersFragmentDoc = new TypedDocumentString(`
    fragment ManifestationIdentifiers on Manifestation {
  pid
  identifiers {
    type
    value
  }
}
    `, {"fragmentName":"ManifestationIdentifiers"});
export const CoverImagesFragmentDoc = new TypedDocumentString(`
    fragment CoverImages on Cover {
  thumbnail
  xSmall {
    url
    width
    height
  }
  small {
    url
    width
    height
  }
  medium {
    url
    width
    height
  }
  large {
    url
    width
    height
  }
}
    `, {"fragmentName":"CoverImages"});
export const ManifestationCoverFragmentDoc = new TypedDocumentString(`
    fragment ManifestationCover on Manifestation {
  pid
  cover {
    ...CoverImages
  }
}
    fragment CoverImages on Cover {
  thumbnail
  xSmall {
    url
    width
    height
  }
  small {
    url
    width
    height
  }
  medium {
    url
    width
    height
  }
  large {
    url
    width
    height
  }
}`, {"fragmentName":"ManifestationCover"});
export const ManifestationDetailsFragmentDoc = new TypedDocumentString(`
    fragment ManifestationDetails on Manifestation {
  physicalDescription {
    summaryFull
    numberOfPages
  }
  dateFirstEdition {
    display
  }
  edition {
    publicationYear {
      display
      year
    }
    edition
    summary
  }
  genreAndForm
  publisher
  contributors {
    display
    roles {
      function {
        singular
      }
    }
  }
  contributorsFromDescription
}
    `, {"fragmentName":"ManifestationDetails"});
export const ManifestationTitlesFragmentDoc = new TypedDocumentString(`
    fragment ManifestationTitles on Manifestation {
  titles {
    identifyingAddition
    full
    main
  }
}
    `, {"fragmentName":"ManifestationTitles"});
export const ManifestationSearchPageTeaserFragmentDoc = new TypedDocumentString(`
    fragment ManifestationSearchPageTeaser on Manifestation {
  ...ManifestationAccess
  ...ManifestationMaterialTypes
  ...ManifestationIdentifiers
  ...ManifestationCover
  ...ManifestationDetails
  ...ManifestationTitles
}
    fragment ManifestationCover on Manifestation {
  pid
  cover {
    ...CoverImages
  }
}
fragment CoverImages on Cover {
  thumbnail
  xSmall {
    url
    width
    height
  }
  small {
    url
    width
    height
  }
  medium {
    url
    width
    height
  }
  large {
    url
    width
    height
  }
}
fragment ManifestationIdentifiers on Manifestation {
  pid
  identifiers {
    type
    value
  }
}
fragment ManifestationAccess on Manifestation {
  accessTypes {
    code
    display
  }
  access {
    __typename
    ... on AccessUrl {
      origin
      url
      loginRequired
    }
    ... on RetrieverService {
      id
    }
    ... on InterLibraryLoan {
      loanIsPossible
    }
    ... on Ereol {
      origin
      url
      canAlwaysBeLoaned
    }
    ... on DigitalArticleService {
      issn
    }
  }
}
fragment ManifestationTitles on Manifestation {
  titles {
    identifyingAddition
    full
    main
  }
}
fragment ManifestationDetails on Manifestation {
  physicalDescription {
    summaryFull
    numberOfPages
  }
  dateFirstEdition {
    display
  }
  edition {
    publicationYear {
      display
      year
    }
    edition
    summary
  }
  genreAndForm
  publisher
  contributors {
    display
    roles {
      function {
        singular
      }
    }
  }
  contributorsFromDescription
}
fragment ManifestationMaterialTypes on Manifestation {
  materialTypes {
    materialTypeGeneral {
      code
      display
    }
    materialTypeSpecific {
      code
      display
    }
  }
}`, {"fragmentName":"ManifestationSearchPageTeaser"});
export const WorkTeaserSearchPageFragmentDoc = new TypedDocumentString(`
    fragment WorkTeaserSearchPage on Work {
  workId
  ...WorkTitles
  ...WorkCreators
  ...WorkMaterialTypes
  ...WorkPublicationYear
  manifestations {
    all {
      ...ManifestationSearchPageTeaser
    }
    bestRepresentation {
      ...ManifestationSearchPageTeaser
    }
  }
}
    fragment ManifestationCover on Manifestation {
  pid
  cover {
    ...CoverImages
  }
}
fragment CoverImages on Cover {
  thumbnail
  xSmall {
    url
    width
    height
  }
  small {
    url
    width
    height
  }
  medium {
    url
    width
    height
  }
  large {
    url
    width
    height
  }
}
fragment ManifestationIdentifiers on Manifestation {
  pid
  identifiers {
    type
    value
  }
}
fragment ManifestationAccess on Manifestation {
  accessTypes {
    code
    display
  }
  access {
    __typename
    ... on AccessUrl {
      origin
      url
      loginRequired
    }
    ... on RetrieverService {
      id
    }
    ... on InterLibraryLoan {
      loanIsPossible
    }
    ... on Ereol {
      origin
      url
      canAlwaysBeLoaned
    }
    ... on DigitalArticleService {
      issn
    }
  }
}
fragment ManifestationTitles on Manifestation {
  titles {
    identifyingAddition
    full
    main
  }
}
fragment ManifestationDetails on Manifestation {
  physicalDescription {
    summaryFull
    numberOfPages
  }
  dateFirstEdition {
    display
  }
  edition {
    publicationYear {
      display
      year
    }
    edition
    summary
  }
  genreAndForm
  publisher
  contributors {
    display
    roles {
      function {
        singular
      }
    }
  }
  contributorsFromDescription
}
fragment ManifestationMaterialTypes on Manifestation {
  materialTypes {
    materialTypeGeneral {
      code
      display
    }
    materialTypeSpecific {
      code
      display
    }
  }
}
fragment ManifestationSearchPageTeaser on Manifestation {
  ...ManifestationAccess
  ...ManifestationMaterialTypes
  ...ManifestationIdentifiers
  ...ManifestationCover
  ...ManifestationDetails
  ...ManifestationTitles
}
fragment WorkMaterialTypes on Work {
  materialTypes {
    materialTypeGeneral {
      display
      code
    }
    materialTypeSpecific {
      display
      code
    }
  }
}
fragment WorkTitles on Work {
  titles {
    full
    original
  }
}
fragment WorkCreators on Work {
  creators {
    display
    __typename
  }
}
fragment WorkPublicationYear on Work {
  workYear {
    display
  }
}`, {"fragmentName":"WorkTeaserSearchPage"});
export const WorkDescriptionFragmentDoc = new TypedDocumentString(`
    fragment WorkDescription on Work {
  abstract
}
    `, {"fragmentName":"WorkDescription"});
export const ManifestationLanguagesFragmentDoc = new TypedDocumentString(`
    fragment ManifestationLanguages on Manifestation {
  languages {
    main {
      display
      iso639Set1
    }
  }
}
    `, {"fragmentName":"ManifestationLanguages"});
export const ManifestationDescriptionFragmentDoc = new TypedDocumentString(`
    fragment ManifestationDescription on Manifestation {
  audience {
    ages {
      display
    }
  }
  series {
    numberInSeries
    title
  }
  subjects {
    all {
      display
    }
  }
}
    `, {"fragmentName":"ManifestationDescription"});
export const ManifestationWorkPageFragmentDoc = new TypedDocumentString(`
    fragment ManifestationWorkPage on Manifestation {
  ...ManifestationMaterialTypes
  ...ManifestationIdentifiers
  ...ManifestationCover
  ...ManifestationAccess
  ...ManifestationTitles
  ...ManifestationLanguages
  ...ManifestationDescription
  ...ManifestationDetails
}
    fragment ManifestationCover on Manifestation {
  pid
  cover {
    ...CoverImages
  }
}
fragment CoverImages on Cover {
  thumbnail
  xSmall {
    url
    width
    height
  }
  small {
    url
    width
    height
  }
  medium {
    url
    width
    height
  }
  large {
    url
    width
    height
  }
}
fragment ManifestationIdentifiers on Manifestation {
  pid
  identifiers {
    type
    value
  }
}
fragment ManifestationAccess on Manifestation {
  accessTypes {
    code
    display
  }
  access {
    __typename
    ... on AccessUrl {
      origin
      url
      loginRequired
    }
    ... on RetrieverService {
      id
    }
    ... on InterLibraryLoan {
      loanIsPossible
    }
    ... on Ereol {
      origin
      url
      canAlwaysBeLoaned
    }
    ... on DigitalArticleService {
      issn
    }
  }
}
fragment ManifestationTitles on Manifestation {
  titles {
    identifyingAddition
    full
    main
  }
}
fragment ManifestationLanguages on Manifestation {
  languages {
    main {
      display
      iso639Set1
    }
  }
}
fragment ManifestationDescription on Manifestation {
  audience {
    ages {
      display
    }
  }
  series {
    numberInSeries
    title
  }
  subjects {
    all {
      display
    }
  }
}
fragment ManifestationDetails on Manifestation {
  physicalDescription {
    summaryFull
    numberOfPages
  }
  dateFirstEdition {
    display
  }
  edition {
    publicationYear {
      display
      year
    }
    edition
    summary
  }
  genreAndForm
  publisher
  contributors {
    display
    roles {
      function {
        singular
      }
    }
  }
  contributorsFromDescription
}
fragment ManifestationMaterialTypes on Manifestation {
  materialTypes {
    materialTypeGeneral {
      code
      display
    }
    materialTypeSpecific {
      code
      display
    }
  }
}`, {"fragmentName":"ManifestationWorkPage"});
export const WorkFullWorkPageFragmentDoc = new TypedDocumentString(`
    fragment WorkFullWorkPage on Work {
  workId
  ...WorkTitles
  ...WorkCreators
  ...WorkMaterialTypes
  ...WorkPublicationYear
  ...WorkDescription
  manifestations {
    all {
      ...ManifestationWorkPage
    }
    bestRepresentation {
      ...ManifestationWorkPage
    }
  }
}
    fragment ManifestationCover on Manifestation {
  pid
  cover {
    ...CoverImages
  }
}
fragment CoverImages on Cover {
  thumbnail
  xSmall {
    url
    width
    height
  }
  small {
    url
    width
    height
  }
  medium {
    url
    width
    height
  }
  large {
    url
    width
    height
  }
}
fragment ManifestationIdentifiers on Manifestation {
  pid
  identifiers {
    type
    value
  }
}
fragment ManifestationAccess on Manifestation {
  accessTypes {
    code
    display
  }
  access {
    __typename
    ... on AccessUrl {
      origin
      url
      loginRequired
    }
    ... on RetrieverService {
      id
    }
    ... on InterLibraryLoan {
      loanIsPossible
    }
    ... on Ereol {
      origin
      url
      canAlwaysBeLoaned
    }
    ... on DigitalArticleService {
      issn
    }
  }
}
fragment ManifestationTitles on Manifestation {
  titles {
    identifyingAddition
    full
    main
  }
}
fragment ManifestationLanguages on Manifestation {
  languages {
    main {
      display
      iso639Set1
    }
  }
}
fragment ManifestationDescription on Manifestation {
  audience {
    ages {
      display
    }
  }
  series {
    numberInSeries
    title
  }
  subjects {
    all {
      display
    }
  }
}
fragment ManifestationDetails on Manifestation {
  physicalDescription {
    summaryFull
    numberOfPages
  }
  dateFirstEdition {
    display
  }
  edition {
    publicationYear {
      display
      year
    }
    edition
    summary
  }
  genreAndForm
  publisher
  contributors {
    display
    roles {
      function {
        singular
      }
    }
  }
  contributorsFromDescription
}
fragment ManifestationMaterialTypes on Manifestation {
  materialTypes {
    materialTypeGeneral {
      code
      display
    }
    materialTypeSpecific {
      code
      display
    }
  }
}
fragment ManifestationWorkPage on Manifestation {
  ...ManifestationMaterialTypes
  ...ManifestationIdentifiers
  ...ManifestationCover
  ...ManifestationAccess
  ...ManifestationTitles
  ...ManifestationLanguages
  ...ManifestationDescription
  ...ManifestationDetails
}
fragment WorkMaterialTypes on Work {
  materialTypes {
    materialTypeGeneral {
      display
      code
    }
    materialTypeSpecific {
      display
      code
    }
  }
}
fragment WorkTitles on Work {
  titles {
    full
    original
  }
}
fragment WorkCreators on Work {
  creators {
    display
    __typename
  }
}
fragment WorkPublicationYear on Work {
  workYear {
    display
  }
}
fragment WorkDescription on Work {
  abstract
}`, {"fragmentName":"WorkFullWorkPage"});
export const ComplexSearchForBookQuizDocument = new TypedDocumentString(`
    query complexSearchForBookQuiz($cql: String!, $limit: PaginationLimitScalar!) {
  complexSearch(cql: $cql) {
    works(offset: 0, limit: $limit) {
      ...WorkTeaserSearchPage
      manifestations {
        all {
          audience {
            ages {
              begin
              end
            }
          }
        }
      }
    }
  }
}
    fragment ManifestationCover on Manifestation {
  pid
  cover {
    ...CoverImages
  }
}
fragment CoverImages on Cover {
  thumbnail
  xSmall {
    url
    width
    height
  }
  small {
    url
    width
    height
  }
  medium {
    url
    width
    height
  }
  large {
    url
    width
    height
  }
}
fragment ManifestationIdentifiers on Manifestation {
  pid
  identifiers {
    type
    value
  }
}
fragment ManifestationAccess on Manifestation {
  accessTypes {
    code
    display
  }
  access {
    __typename
    ... on AccessUrl {
      origin
      url
      loginRequired
    }
    ... on RetrieverService {
      id
    }
    ... on InterLibraryLoan {
      loanIsPossible
    }
    ... on Ereol {
      origin
      url
      canAlwaysBeLoaned
    }
    ... on DigitalArticleService {
      issn
    }
  }
}
fragment ManifestationTitles on Manifestation {
  titles {
    identifyingAddition
    full
    main
  }
}
fragment ManifestationDetails on Manifestation {
  physicalDescription {
    summaryFull
    numberOfPages
  }
  dateFirstEdition {
    display
  }
  edition {
    publicationYear {
      display
      year
    }
    edition
    summary
  }
  genreAndForm
  publisher
  contributors {
    display
    roles {
      function {
        singular
      }
    }
  }
  contributorsFromDescription
}
fragment ManifestationMaterialTypes on Manifestation {
  materialTypes {
    materialTypeGeneral {
      code
      display
    }
    materialTypeSpecific {
      code
      display
    }
  }
}
fragment ManifestationSearchPageTeaser on Manifestation {
  ...ManifestationAccess
  ...ManifestationMaterialTypes
  ...ManifestationIdentifiers
  ...ManifestationCover
  ...ManifestationDetails
  ...ManifestationTitles
}
fragment WorkMaterialTypes on Work {
  materialTypes {
    materialTypeGeneral {
      display
      code
    }
    materialTypeSpecific {
      display
      code
    }
  }
}
fragment WorkTitles on Work {
  titles {
    full
    original
  }
}
fragment WorkCreators on Work {
  creators {
    display
    __typename
  }
}
fragment WorkPublicationYear on Work {
  workYear {
    display
  }
}
fragment WorkTeaserSearchPage on Work {
  workId
  ...WorkTitles
  ...WorkCreators
  ...WorkMaterialTypes
  ...WorkPublicationYear
  manifestations {
    all {
      ...ManifestationSearchPageTeaser
    }
    bestRepresentation {
      ...ManifestationSearchPageTeaser
    }
  }
}`);

export const useComplexSearchForBookQuizQuery = <
      TData = ComplexSearchForBookQuizQuery,
      TError = unknown
    >(
      variables: ComplexSearchForBookQuizQueryVariables,
      options?: Omit<UseQueryOptions<ComplexSearchForBookQuizQuery, TError, TData>, 'queryKey'> & { queryKey?: UseQueryOptions<ComplexSearchForBookQuizQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useQuery<ComplexSearchForBookQuizQuery, TError, TData>(
      {
    queryKey: ['complexSearchForBookQuiz', variables],
    queryFn: fetchData<ComplexSearchForBookQuizQuery, ComplexSearchForBookQuizQueryVariables>(ComplexSearchForBookQuizDocument, variables),
    ...options
  }
    )};

useComplexSearchForBookQuizQuery.getKey = (variables: ComplexSearchForBookQuizQueryVariables) => ['complexSearchForBookQuiz', variables];

export const useSuspenseComplexSearchForBookQuizQuery = <
      TData = ComplexSearchForBookQuizQuery,
      TError = unknown
    >(
      variables: ComplexSearchForBookQuizQueryVariables,
      options?: Omit<UseSuspenseQueryOptions<ComplexSearchForBookQuizQuery, TError, TData>, 'queryKey'> & { queryKey?: UseSuspenseQueryOptions<ComplexSearchForBookQuizQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useSuspenseQuery<ComplexSearchForBookQuizQuery, TError, TData>(
      {
    queryKey: ['complexSearchForBookQuiz', variables],
    queryFn: fetchData<ComplexSearchForBookQuizQuery, ComplexSearchForBookQuizQueryVariables>(ComplexSearchForBookQuizDocument, variables),
    ...options
  }
    )};

useSuspenseComplexSearchForBookQuizQuery.getKey = (variables: ComplexSearchForBookQuizQueryVariables) => ['complexSearchForBookQuiz', variables];


useComplexSearchForBookQuizQuery.fetcher = (variables: ComplexSearchForBookQuizQueryVariables, options?: RequestInit['headers']) => fetchData<ComplexSearchForBookQuizQuery, ComplexSearchForBookQuizQueryVariables>(ComplexSearchForBookQuizDocument, variables, options);

export const SearchWithPaginationDocument = new TypedDocumentString(`
    query searchWithPagination($q: SearchQueryInput!, $offset: Int!, $limit: PaginationLimitScalar!, $filters: SearchFiltersInput) {
  search(q: $q, filters: $filters) {
    hitcount
    works(offset: $offset, limit: $limit) {
      ...WorkTeaserSearchPage
    }
  }
}
    fragment ManifestationCover on Manifestation {
  pid
  cover {
    ...CoverImages
  }
}
fragment CoverImages on Cover {
  thumbnail
  xSmall {
    url
    width
    height
  }
  small {
    url
    width
    height
  }
  medium {
    url
    width
    height
  }
  large {
    url
    width
    height
  }
}
fragment ManifestationIdentifiers on Manifestation {
  pid
  identifiers {
    type
    value
  }
}
fragment ManifestationAccess on Manifestation {
  accessTypes {
    code
    display
  }
  access {
    __typename
    ... on AccessUrl {
      origin
      url
      loginRequired
    }
    ... on RetrieverService {
      id
    }
    ... on InterLibraryLoan {
      loanIsPossible
    }
    ... on Ereol {
      origin
      url
      canAlwaysBeLoaned
    }
    ... on DigitalArticleService {
      issn
    }
  }
}
fragment ManifestationTitles on Manifestation {
  titles {
    identifyingAddition
    full
    main
  }
}
fragment ManifestationDetails on Manifestation {
  physicalDescription {
    summaryFull
    numberOfPages
  }
  dateFirstEdition {
    display
  }
  edition {
    publicationYear {
      display
      year
    }
    edition
    summary
  }
  genreAndForm
  publisher
  contributors {
    display
    roles {
      function {
        singular
      }
    }
  }
  contributorsFromDescription
}
fragment ManifestationMaterialTypes on Manifestation {
  materialTypes {
    materialTypeGeneral {
      code
      display
    }
    materialTypeSpecific {
      code
      display
    }
  }
}
fragment ManifestationSearchPageTeaser on Manifestation {
  ...ManifestationAccess
  ...ManifestationMaterialTypes
  ...ManifestationIdentifiers
  ...ManifestationCover
  ...ManifestationDetails
  ...ManifestationTitles
}
fragment WorkMaterialTypes on Work {
  materialTypes {
    materialTypeGeneral {
      display
      code
    }
    materialTypeSpecific {
      display
      code
    }
  }
}
fragment WorkTitles on Work {
  titles {
    full
    original
  }
}
fragment WorkCreators on Work {
  creators {
    display
    __typename
  }
}
fragment WorkPublicationYear on Work {
  workYear {
    display
  }
}
fragment WorkTeaserSearchPage on Work {
  workId
  ...WorkTitles
  ...WorkCreators
  ...WorkMaterialTypes
  ...WorkPublicationYear
  manifestations {
    all {
      ...ManifestationSearchPageTeaser
    }
    bestRepresentation {
      ...ManifestationSearchPageTeaser
    }
  }
}`);

export const useSearchWithPaginationQuery = <
      TData = SearchWithPaginationQuery,
      TError = unknown
    >(
      variables: SearchWithPaginationQueryVariables,
      options?: Omit<UseQueryOptions<SearchWithPaginationQuery, TError, TData>, 'queryKey'> & { queryKey?: UseQueryOptions<SearchWithPaginationQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useQuery<SearchWithPaginationQuery, TError, TData>(
      {
    queryKey: ['searchWithPagination', variables],
    queryFn: fetchData<SearchWithPaginationQuery, SearchWithPaginationQueryVariables>(SearchWithPaginationDocument, variables),
    ...options
  }
    )};

useSearchWithPaginationQuery.getKey = (variables: SearchWithPaginationQueryVariables) => ['searchWithPagination', variables];

export const useSuspenseSearchWithPaginationQuery = <
      TData = SearchWithPaginationQuery,
      TError = unknown
    >(
      variables: SearchWithPaginationQueryVariables,
      options?: Omit<UseSuspenseQueryOptions<SearchWithPaginationQuery, TError, TData>, 'queryKey'> & { queryKey?: UseSuspenseQueryOptions<SearchWithPaginationQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useSuspenseQuery<SearchWithPaginationQuery, TError, TData>(
      {
    queryKey: ['searchWithPagination', variables],
    queryFn: fetchData<SearchWithPaginationQuery, SearchWithPaginationQueryVariables>(SearchWithPaginationDocument, variables),
    ...options
  }
    )};

useSuspenseSearchWithPaginationQuery.getKey = (variables: SearchWithPaginationQueryVariables) => ['searchWithPagination', variables];


useSearchWithPaginationQuery.fetcher = (variables: SearchWithPaginationQueryVariables, options?: RequestInit['headers']) => fetchData<SearchWithPaginationQuery, SearchWithPaginationQueryVariables>(SearchWithPaginationDocument, variables, options);

export const SearchFacetsDocument = new TypedDocumentString(`
    query searchFacets($q: SearchQueryInput!, $facets: [FacetFieldEnum!]!, $facetLimit: Int!, $filters: SearchFiltersInput) {
  search(q: $q, filters: $filters) {
    facets(facets: $facets) {
      ...SearchFacet
    }
  }
}
    fragment SearchFacet on FacetResult {
  name
  values(limit: $facetLimit) {
    key
    term
    score
  }
}`);

export const useSearchFacetsQuery = <
      TData = SearchFacetsQuery,
      TError = unknown
    >(
      variables: SearchFacetsQueryVariables,
      options?: Omit<UseQueryOptions<SearchFacetsQuery, TError, TData>, 'queryKey'> & { queryKey?: UseQueryOptions<SearchFacetsQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useQuery<SearchFacetsQuery, TError, TData>(
      {
    queryKey: ['searchFacets', variables],
    queryFn: fetchData<SearchFacetsQuery, SearchFacetsQueryVariables>(SearchFacetsDocument, variables),
    ...options
  }
    )};

useSearchFacetsQuery.getKey = (variables: SearchFacetsQueryVariables) => ['searchFacets', variables];

export const useSuspenseSearchFacetsQuery = <
      TData = SearchFacetsQuery,
      TError = unknown
    >(
      variables: SearchFacetsQueryVariables,
      options?: Omit<UseSuspenseQueryOptions<SearchFacetsQuery, TError, TData>, 'queryKey'> & { queryKey?: UseSuspenseQueryOptions<SearchFacetsQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useSuspenseQuery<SearchFacetsQuery, TError, TData>(
      {
    queryKey: ['searchFacets', variables],
    queryFn: fetchData<SearchFacetsQuery, SearchFacetsQueryVariables>(SearchFacetsDocument, variables),
    ...options
  }
    )};

useSuspenseSearchFacetsQuery.getKey = (variables: SearchFacetsQueryVariables) => ['searchFacets', variables];


useSearchFacetsQuery.fetcher = (variables: SearchFacetsQueryVariables, options?: RequestInit['headers']) => fetchData<SearchFacetsQuery, SearchFacetsQueryVariables>(SearchFacetsDocument, variables, options);

export const ComplexSearchForWorkTeaserDocument = new TypedDocumentString(`
    query complexSearchForWorkTeaser($cql: String!, $offset: Int!, $limit: PaginationLimitScalar!, $filters: ComplexSearchFiltersInput!) {
  complexSearch(cql: $cql, filters: $filters) {
    hitcount
    works(offset: $offset, limit: $limit) {
      ...WorkTeaserSearchPage
    }
  }
}
    fragment ManifestationCover on Manifestation {
  pid
  cover {
    ...CoverImages
  }
}
fragment CoverImages on Cover {
  thumbnail
  xSmall {
    url
    width
    height
  }
  small {
    url
    width
    height
  }
  medium {
    url
    width
    height
  }
  large {
    url
    width
    height
  }
}
fragment ManifestationIdentifiers on Manifestation {
  pid
  identifiers {
    type
    value
  }
}
fragment ManifestationAccess on Manifestation {
  accessTypes {
    code
    display
  }
  access {
    __typename
    ... on AccessUrl {
      origin
      url
      loginRequired
    }
    ... on RetrieverService {
      id
    }
    ... on InterLibraryLoan {
      loanIsPossible
    }
    ... on Ereol {
      origin
      url
      canAlwaysBeLoaned
    }
    ... on DigitalArticleService {
      issn
    }
  }
}
fragment ManifestationTitles on Manifestation {
  titles {
    identifyingAddition
    full
    main
  }
}
fragment ManifestationDetails on Manifestation {
  physicalDescription {
    summaryFull
    numberOfPages
  }
  dateFirstEdition {
    display
  }
  edition {
    publicationYear {
      display
      year
    }
    edition
    summary
  }
  genreAndForm
  publisher
  contributors {
    display
    roles {
      function {
        singular
      }
    }
  }
  contributorsFromDescription
}
fragment ManifestationMaterialTypes on Manifestation {
  materialTypes {
    materialTypeGeneral {
      code
      display
    }
    materialTypeSpecific {
      code
      display
    }
  }
}
fragment ManifestationSearchPageTeaser on Manifestation {
  ...ManifestationAccess
  ...ManifestationMaterialTypes
  ...ManifestationIdentifiers
  ...ManifestationCover
  ...ManifestationDetails
  ...ManifestationTitles
}
fragment WorkMaterialTypes on Work {
  materialTypes {
    materialTypeGeneral {
      display
      code
    }
    materialTypeSpecific {
      display
      code
    }
  }
}
fragment WorkTitles on Work {
  titles {
    full
    original
  }
}
fragment WorkCreators on Work {
  creators {
    display
    __typename
  }
}
fragment WorkPublicationYear on Work {
  workYear {
    display
  }
}
fragment WorkTeaserSearchPage on Work {
  workId
  ...WorkTitles
  ...WorkCreators
  ...WorkMaterialTypes
  ...WorkPublicationYear
  manifestations {
    all {
      ...ManifestationSearchPageTeaser
    }
    bestRepresentation {
      ...ManifestationSearchPageTeaser
    }
  }
}`);

export const useComplexSearchForWorkTeaserQuery = <
      TData = ComplexSearchForWorkTeaserQuery,
      TError = unknown
    >(
      variables: ComplexSearchForWorkTeaserQueryVariables,
      options?: Omit<UseQueryOptions<ComplexSearchForWorkTeaserQuery, TError, TData>, 'queryKey'> & { queryKey?: UseQueryOptions<ComplexSearchForWorkTeaserQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useQuery<ComplexSearchForWorkTeaserQuery, TError, TData>(
      {
    queryKey: ['complexSearchForWorkTeaser', variables],
    queryFn: fetchData<ComplexSearchForWorkTeaserQuery, ComplexSearchForWorkTeaserQueryVariables>(ComplexSearchForWorkTeaserDocument, variables),
    ...options
  }
    )};

useComplexSearchForWorkTeaserQuery.getKey = (variables: ComplexSearchForWorkTeaserQueryVariables) => ['complexSearchForWorkTeaser', variables];

export const useSuspenseComplexSearchForWorkTeaserQuery = <
      TData = ComplexSearchForWorkTeaserQuery,
      TError = unknown
    >(
      variables: ComplexSearchForWorkTeaserQueryVariables,
      options?: Omit<UseSuspenseQueryOptions<ComplexSearchForWorkTeaserQuery, TError, TData>, 'queryKey'> & { queryKey?: UseSuspenseQueryOptions<ComplexSearchForWorkTeaserQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useSuspenseQuery<ComplexSearchForWorkTeaserQuery, TError, TData>(
      {
    queryKey: ['complexSearchForWorkTeaser', variables],
    queryFn: fetchData<ComplexSearchForWorkTeaserQuery, ComplexSearchForWorkTeaserQueryVariables>(ComplexSearchForWorkTeaserDocument, variables),
    ...options
  }
    )};

useSuspenseComplexSearchForWorkTeaserQuery.getKey = (variables: ComplexSearchForWorkTeaserQueryVariables) => ['complexSearchForWorkTeaser', variables];


useComplexSearchForWorkTeaserQuery.fetcher = (variables: ComplexSearchForWorkTeaserQueryVariables, options?: RequestInit['headers']) => fetchData<ComplexSearchForWorkTeaserQuery, ComplexSearchForWorkTeaserQueryVariables>(ComplexSearchForWorkTeaserDocument, variables, options);

export const GetManifestationsByFaustDocument = new TypedDocumentString(`
    query getManifestationsByFaust($faust: [String!]!) {
  manifestations(faust: $faust) {
    pid
    audience {
      childrenOrAdults {
        code
      }
    }
    ownerWork {
      ...WorkTeaserSearchPage
    }
  }
}
    fragment ManifestationCover on Manifestation {
  pid
  cover {
    ...CoverImages
  }
}
fragment CoverImages on Cover {
  thumbnail
  xSmall {
    url
    width
    height
  }
  small {
    url
    width
    height
  }
  medium {
    url
    width
    height
  }
  large {
    url
    width
    height
  }
}
fragment ManifestationIdentifiers on Manifestation {
  pid
  identifiers {
    type
    value
  }
}
fragment ManifestationAccess on Manifestation {
  accessTypes {
    code
    display
  }
  access {
    __typename
    ... on AccessUrl {
      origin
      url
      loginRequired
    }
    ... on RetrieverService {
      id
    }
    ... on InterLibraryLoan {
      loanIsPossible
    }
    ... on Ereol {
      origin
      url
      canAlwaysBeLoaned
    }
    ... on DigitalArticleService {
      issn
    }
  }
}
fragment ManifestationTitles on Manifestation {
  titles {
    identifyingAddition
    full
    main
  }
}
fragment ManifestationDetails on Manifestation {
  physicalDescription {
    summaryFull
    numberOfPages
  }
  dateFirstEdition {
    display
  }
  edition {
    publicationYear {
      display
      year
    }
    edition
    summary
  }
  genreAndForm
  publisher
  contributors {
    display
    roles {
      function {
        singular
      }
    }
  }
  contributorsFromDescription
}
fragment ManifestationMaterialTypes on Manifestation {
  materialTypes {
    materialTypeGeneral {
      code
      display
    }
    materialTypeSpecific {
      code
      display
    }
  }
}
fragment ManifestationSearchPageTeaser on Manifestation {
  ...ManifestationAccess
  ...ManifestationMaterialTypes
  ...ManifestationIdentifiers
  ...ManifestationCover
  ...ManifestationDetails
  ...ManifestationTitles
}
fragment WorkMaterialTypes on Work {
  materialTypes {
    materialTypeGeneral {
      display
      code
    }
    materialTypeSpecific {
      display
      code
    }
  }
}
fragment WorkTitles on Work {
  titles {
    full
    original
  }
}
fragment WorkCreators on Work {
  creators {
    display
    __typename
  }
}
fragment WorkPublicationYear on Work {
  workYear {
    display
  }
}
fragment WorkTeaserSearchPage on Work {
  workId
  ...WorkTitles
  ...WorkCreators
  ...WorkMaterialTypes
  ...WorkPublicationYear
  manifestations {
    all {
      ...ManifestationSearchPageTeaser
    }
    bestRepresentation {
      ...ManifestationSearchPageTeaser
    }
  }
}`);

export const useGetManifestationsByFaustQuery = <
      TData = GetManifestationsByFaustQuery,
      TError = unknown
    >(
      variables: GetManifestationsByFaustQueryVariables,
      options?: Omit<UseQueryOptions<GetManifestationsByFaustQuery, TError, TData>, 'queryKey'> & { queryKey?: UseQueryOptions<GetManifestationsByFaustQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useQuery<GetManifestationsByFaustQuery, TError, TData>(
      {
    queryKey: ['getManifestationsByFaust', variables],
    queryFn: fetchData<GetManifestationsByFaustQuery, GetManifestationsByFaustQueryVariables>(GetManifestationsByFaustDocument, variables),
    ...options
  }
    )};

useGetManifestationsByFaustQuery.getKey = (variables: GetManifestationsByFaustQueryVariables) => ['getManifestationsByFaust', variables];

export const useSuspenseGetManifestationsByFaustQuery = <
      TData = GetManifestationsByFaustQuery,
      TError = unknown
    >(
      variables: GetManifestationsByFaustQueryVariables,
      options?: Omit<UseSuspenseQueryOptions<GetManifestationsByFaustQuery, TError, TData>, 'queryKey'> & { queryKey?: UseSuspenseQueryOptions<GetManifestationsByFaustQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useSuspenseQuery<GetManifestationsByFaustQuery, TError, TData>(
      {
    queryKey: ['getManifestationsByFaust', variables],
    queryFn: fetchData<GetManifestationsByFaustQuery, GetManifestationsByFaustQueryVariables>(GetManifestationsByFaustDocument, variables),
    ...options
  }
    )};

useSuspenseGetManifestationsByFaustQuery.getKey = (variables: GetManifestationsByFaustQueryVariables) => ['getManifestationsByFaust', variables];


useGetManifestationsByFaustQuery.fetcher = (variables: GetManifestationsByFaustQueryVariables, options?: RequestInit['headers']) => fetchData<GetManifestationsByFaustQuery, GetManifestationsByFaustQueryVariables>(GetManifestationsByFaustDocument, variables, options);

export const GetMaterialDocument = new TypedDocumentString(`
    query getMaterial($wid: String!) {
  work(id: $wid) {
    ...WorkFullWorkPage
  }
}
    fragment ManifestationCover on Manifestation {
  pid
  cover {
    ...CoverImages
  }
}
fragment CoverImages on Cover {
  thumbnail
  xSmall {
    url
    width
    height
  }
  small {
    url
    width
    height
  }
  medium {
    url
    width
    height
  }
  large {
    url
    width
    height
  }
}
fragment ManifestationIdentifiers on Manifestation {
  pid
  identifiers {
    type
    value
  }
}
fragment ManifestationAccess on Manifestation {
  accessTypes {
    code
    display
  }
  access {
    __typename
    ... on AccessUrl {
      origin
      url
      loginRequired
    }
    ... on RetrieverService {
      id
    }
    ... on InterLibraryLoan {
      loanIsPossible
    }
    ... on Ereol {
      origin
      url
      canAlwaysBeLoaned
    }
    ... on DigitalArticleService {
      issn
    }
  }
}
fragment ManifestationTitles on Manifestation {
  titles {
    identifyingAddition
    full
    main
  }
}
fragment ManifestationLanguages on Manifestation {
  languages {
    main {
      display
      iso639Set1
    }
  }
}
fragment ManifestationDescription on Manifestation {
  audience {
    ages {
      display
    }
  }
  series {
    numberInSeries
    title
  }
  subjects {
    all {
      display
    }
  }
}
fragment ManifestationDetails on Manifestation {
  physicalDescription {
    summaryFull
    numberOfPages
  }
  dateFirstEdition {
    display
  }
  edition {
    publicationYear {
      display
      year
    }
    edition
    summary
  }
  genreAndForm
  publisher
  contributors {
    display
    roles {
      function {
        singular
      }
    }
  }
  contributorsFromDescription
}
fragment ManifestationMaterialTypes on Manifestation {
  materialTypes {
    materialTypeGeneral {
      code
      display
    }
    materialTypeSpecific {
      code
      display
    }
  }
}
fragment ManifestationWorkPage on Manifestation {
  ...ManifestationMaterialTypes
  ...ManifestationIdentifiers
  ...ManifestationCover
  ...ManifestationAccess
  ...ManifestationTitles
  ...ManifestationLanguages
  ...ManifestationDescription
  ...ManifestationDetails
}
fragment WorkMaterialTypes on Work {
  materialTypes {
    materialTypeGeneral {
      display
      code
    }
    materialTypeSpecific {
      display
      code
    }
  }
}
fragment WorkTitles on Work {
  titles {
    full
    original
  }
}
fragment WorkCreators on Work {
  creators {
    display
    __typename
  }
}
fragment WorkPublicationYear on Work {
  workYear {
    display
  }
}
fragment WorkDescription on Work {
  abstract
}
fragment WorkFullWorkPage on Work {
  workId
  ...WorkTitles
  ...WorkCreators
  ...WorkMaterialTypes
  ...WorkPublicationYear
  ...WorkDescription
  manifestations {
    all {
      ...ManifestationWorkPage
    }
    bestRepresentation {
      ...ManifestationWorkPage
    }
  }
}`);

export const useGetMaterialQuery = <
      TData = GetMaterialQuery,
      TError = unknown
    >(
      variables: GetMaterialQueryVariables,
      options?: Omit<UseQueryOptions<GetMaterialQuery, TError, TData>, 'queryKey'> & { queryKey?: UseQueryOptions<GetMaterialQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useQuery<GetMaterialQuery, TError, TData>(
      {
    queryKey: ['getMaterial', variables],
    queryFn: fetchData<GetMaterialQuery, GetMaterialQueryVariables>(GetMaterialDocument, variables),
    ...options
  }
    )};

useGetMaterialQuery.getKey = (variables: GetMaterialQueryVariables) => ['getMaterial', variables];

export const useSuspenseGetMaterialQuery = <
      TData = GetMaterialQuery,
      TError = unknown
    >(
      variables: GetMaterialQueryVariables,
      options?: Omit<UseSuspenseQueryOptions<GetMaterialQuery, TError, TData>, 'queryKey'> & { queryKey?: UseSuspenseQueryOptions<GetMaterialQuery, TError, TData>['queryKey'] }
    ) => {
    
    return useSuspenseQuery<GetMaterialQuery, TError, TData>(
      {
    queryKey: ['getMaterial', variables],
    queryFn: fetchData<GetMaterialQuery, GetMaterialQueryVariables>(GetMaterialDocument, variables),
    ...options
  }
    )};

useSuspenseGetMaterialQuery.getKey = (variables: GetMaterialQueryVariables) => ['getMaterial', variables];


useGetMaterialQuery.fetcher = (variables: GetMaterialQueryVariables, options?: RequestInit['headers']) => fetchData<GetMaterialQuery, GetMaterialQueryVariables>(GetMaterialDocument, variables, options);

export const operationNames = {
  Query: {
    complexSearchForBookQuiz: 'complexSearchForBookQuiz',
    searchWithPagination: 'searchWithPagination',
    searchFacets: 'searchFacets',
    complexSearchForWorkTeaser: 'complexSearchForWorkTeaser',
    getManifestationsByFaust: 'getManifestationsByFaust',
    getMaterial: 'getMaterial'
  },
  Fragment: {
    SearchFacet: 'SearchFacet',
    ManifestationCover: 'ManifestationCover',
    CoverImages: 'CoverImages',
    ManifestationIdentifiers: 'ManifestationIdentifiers',
    ManifestationAccess: 'ManifestationAccess',
    ManifestationTitles: 'ManifestationTitles',
    ManifestationLanguages: 'ManifestationLanguages',
    ManifestationDescription: 'ManifestationDescription',
    ManifestationDetails: 'ManifestationDetails',
    ManifestationMaterialTypes: 'ManifestationMaterialTypes',
    ManifestationSearchPageTeaser: 'ManifestationSearchPageTeaser',
    ManifestationWorkPage: 'ManifestationWorkPage',
    WorkAccess: 'WorkAccess',
    WorkMaterialTypes: 'WorkMaterialTypes',
    WorkTitles: 'WorkTitles',
    WorkCreators: 'WorkCreators',
    WorkPublicationYear: 'WorkPublicationYear',
    WorkDescription: 'WorkDescription',
    WorkTeaserSearchPage: 'WorkTeaserSearchPage',
    WorkFullWorkPage: 'WorkFullWorkPage'
  }
}