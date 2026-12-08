import { DocumentTypeDecoration } from "@graphql-typed-document-node/core";
import {
  useQuery,
  useMutation,
  UseQueryOptions,
  UseMutationOptions
} from "@tanstack/react-query";
import { fetcher } from "../graphql-fetcher";
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> =
  | T
  | {
      [P in keyof T]?: P extends " $fragmentName" | "__typename" ? T[P] : never;
    };
export enum AccessTypeCodeEnum {
  Online = "ONLINE",
  Physical = "PHYSICAL",
  Unknown = "UNKNOWN"
}

export enum CsHoldingsStatusEnum {
  /** Item is discarded by the branch */
  Discarded = "DISCARDED",
  /** Item is lost by the branch and not available */
  Lost = "LOST",
  /** Item is not for loan by the branch */
  Notforloan = "NOTFORLOAN",
  /** Item is on loan and not available */
  Onloan = "ONLOAN",
  /** Item is on order by the branch */
  Onorder = "ONORDER",
  /** Item is physically available at the branch */
  Onshelf = "ONSHELF"
}

export enum ChildOrAdultCodeEnum {
  ForAdults = "FOR_ADULTS",
  ForChildren = "FOR_CHILDREN"
}

/** The supported facet fields */
export enum ComplexSearchFacetsEnum {
  Accesstype = "ACCESSTYPE",
  Ages = "AGES",
  Cataloguecode = "CATALOGUECODE",
  Chambermusictype = "CHAMBERMUSICTYPE",
  Choirtype = "CHOIRTYPE",
  Contributor = "CONTRIBUTOR",
  Contributorfunction = "CONTRIBUTORFUNCTION",
  Creator = "CREATOR",
  Creatorcontributor = "CREATORCONTRIBUTOR",
  Creatorcontributorfunction = "CREATORCONTRIBUTORFUNCTION",
  Creatorfunction = "CREATORFUNCTION",
  Datefirstedition = "DATEFIRSTEDITION",
  Fictionalcharacter = "FICTIONALCHARACTER",
  Filmnationality = "FILMNATIONALITY",
  Gameplatform = "GAMEPLATFORM",
  Generalaudience = "GENERALAUDIENCE",
  Generalmaterialtype = "GENERALMATERIALTYPE",
  Genreandform = "GENREANDFORM",
  Hostpublication = "HOSTPUBLICATION",
  Hostpublicationtype = "HOSTPUBLICATIONTYPE",
  Instrument = "INSTRUMENT",
  Issue = "ISSUE",
  Language = "LANGUAGE",
  Let = "LET",
  Libraryrecommendation = "LIBRARYRECOMMENDATION",
  Lix = "LIX",
  Mainlanguage = "MAINLANGUAGE",
  Mediacouncilagerestriction = "MEDIACOUNCILAGERESTRICTION",
  Mood = "MOOD",
  Musicalensembleorcast = "MUSICALENSEMBLEORCAST",
  Narrativetechnique = "NARRATIVETECHNIQUE",
  Pegi = "PEGI",
  Players = "PLAYERS",
  Primarytarget = "PRIMARYTARGET",
  Publicationstatus = "PUBLICATIONSTATUS",
  Publicationyear = "PUBLICATIONYEAR",
  Series = "SERIES",
  Setting = "SETTING",
  Source = "SOURCE",
  Specificmaterialtype = "SPECIFICMATERIALTYPE",
  Spokenlanguage = "SPOKENLANGUAGE",
  Subject = "SUBJECT",
  Subtitlelanguage = "SUBTITLELANGUAGE",
  Typeofscore = "TYPEOFSCORE"
}

/** The facets to ask for */
export type ComplexSearchFacetsInput = {
  facetLimit: number;
  facets?: Array<ComplexSearchFacetsEnum> | null | undefined;
};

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

export enum ComplexSuggestionTypeEnum {
  Contributorfunction = "CONTRIBUTORFUNCTION",
  Creator = "CREATOR",
  Creatorcontributor = "CREATORCONTRIBUTOR",
  Creatorcontributorfunction = "CREATORCONTRIBUTORFUNCTION",
  Creatorfunction = "CREATORFUNCTION",
  Default = "DEFAULT",
  Fictionalcharacter = "FICTIONALCHARACTER",
  Hostpublication = "HOSTPUBLICATION",
  Publisher = "PUBLISHER",
  Series = "SERIES",
  Subject = "SUBJECT",
  Title = "TITLE"
}

export enum ContentsEntityEnum {
  Articles = "ARTICLES",
  Chapters = "CHAPTERS",
  Fiction = "FICTION",
  MusicTracks = "MUSIC_TRACKS",
  NotSpecified = "NOT_SPECIFIED",
  SheetMusic = "SHEET_MUSIC"
}

export type CopyRequestInput = {
  authorOfComponent?: string | null | undefined;
  issueOfComponent?: string | null | undefined;
  openURL?: string | null | undefined;
  pagesOfComponent?: string | null | undefined;
  pickUpAgencySubdivision?: string | null | undefined;
  /** The pid of an article or periodica */
  pid: string;
  publicationDateOfComponent?: string | null | undefined;
  publicationTitle?: string | null | undefined;
  publicationYearOfComponent?: string | null | undefined;
  titleOfComponent?: string | null | undefined;
  userInterestDate?: string | null | undefined;
  userMail?: string | null | undefined;
  userName?: string | null | undefined;
  volumeOfComponent?: string | null | undefined;
};

export enum CopyRequestStatusEnum {
  BorchkUserBlockedByAgency = "BORCHK_USER_BLOCKED_BY_AGENCY",
  BorchkUserNotVerified = "BORCHK_USER_NOT_VERIFIED",
  BorchkUserNoLongerExistOnAgency = "BORCHK_USER_NO_LONGER_EXIST_ON_AGENCY",
  ErrorAgencyNotSubscribed = "ERROR_AGENCY_NOT_SUBSCRIBED",
  ErrorInvalidPickupBranch = "ERROR_INVALID_PICKUP_BRANCH",
  ErrorMissingClientConfiguration = "ERROR_MISSING_CLIENT_CONFIGURATION",
  ErrorMissingMunicipalityagencyid = "ERROR_MISSING_MUNICIPALITYAGENCYID",
  ErrorMunicipalityagencyidNotFound = "ERROR_MUNICIPALITYAGENCYID_NOT_FOUND",
  ErrorPidNotReservable = "ERROR_PID_NOT_RESERVABLE",
  ErrorUnauthenticatedUser = "ERROR_UNAUTHENTICATED_USER",
  InternalError = "INTERNAL_ERROR",
  Ok = "OK",
  UnknownUser = "UNKNOWN_USER"
}

/** The supported facet fields */
export enum FacetFieldEnum {
  Accesstypes = "ACCESSTYPES",
  Age = "AGE",
  Canalwaysbeloaned = "CANALWAYSBELOANED",
  Childrenoradults = "CHILDRENORADULTS",
  Creators = "CREATORS",
  Dk5 = "DK5",
  Fictionalcharacters = "FICTIONALCHARACTERS",
  Fictionnonfiction = "FICTIONNONFICTION",
  Gameplatform = "GAMEPLATFORM",
  Generalaudience = "GENERALAUDIENCE",
  Genreandform = "GENREANDFORM",
  Let = "LET",
  Libraryrecommendation = "LIBRARYRECOMMENDATION",
  Lix = "LIX",
  Mainlanguages = "MAINLANGUAGES",
  Materialtypesgeneral = "MATERIALTYPESGENERAL",
  Materialtypesspecific = "MATERIALTYPESSPECIFIC",
  Subjects = "SUBJECTS",
  Worktypes = "WORKTYPES",
  Year = "YEAR"
}

export enum FictionNonfictionCodeEnum {
  Fiction = "FICTION",
  Nonfiction = "NONFICTION",
  NotSpecified = "NOT_SPECIFIED"
}

export enum GeneralMaterialTypeCodeEnum {
  Articles = "ARTICLES",
  AudioBooks = "AUDIO_BOOKS",
  BoardGames = "BOARD_GAMES",
  Books = "BOOKS",
  Comics = "COMICS",
  ComputerGames = "COMPUTER_GAMES",
  Ebooks = "EBOOKS",
  Films = "FILMS",
  ImageMaterials = "IMAGE_MATERIALS",
  Music = "MUSIC",
  NewspaperJournals = "NEWSPAPER_JOURNALS",
  Other = "OTHER",
  Podcasts = "PODCASTS",
  SheetMusic = "SHEET_MUSIC",
  TvSeries = "TV_SERIES"
}

export enum HoldingsStatusEnum {
  /** Holding is on loan */
  Onloan = "ONLOAN",
  /** Holding is physically available at the branch */
  Onshelf = "ONSHELF"
}

export enum IdentifierTypeEnum {
  Barcode = "BARCODE",
  Doi = "DOI",
  Isbn = "ISBN",
  Ismn = "ISMN",
  Issn = "ISSN",
  Movie = "MOVIE",
  Music = "MUSIC",
  NotSpecified = "NOT_SPECIFIED",
  OrderNumber = "ORDER_NUMBER",
  Publizon = "PUBLIZON",
  Upc = "UPC",
  Uri = "URI"
}

export enum LinkStatusEnum {
  Broken = "BROKEN",
  Gone = "GONE",
  Invalid = "INVALID",
  Ok = "OK"
}

export enum OrderTypeEnum {
  Estimate = "ESTIMATE",
  Hold = "HOLD",
  Loan = "LOAN",
  NonReturnableCopy = "NON_RETURNABLE_COPY",
  Normal = "NORMAL",
  StackRetrieval = "STACK_RETRIEVAL"
}

/** Error codes returned when an article cannot be fetched or the user is not allowed to access it. */
export enum RetrieverErrorEnum {
  ArticleNotFound = "ARTICLE_NOT_FOUND",
  BorrowercheckNotAllowed = "BORROWERCHECK_NOT_ALLOWED",
  BorrowerNotFound = "BORROWER_NOT_FOUND",
  BorrowerNotInMunicipality = "BORROWER_NOT_IN_MUNICIPALITY",
  BorrowerNotLoggedIn = "BORROWER_NOT_LOGGED_IN",
  InternalServerError = "INTERNAL_SERVER_ERROR",
  LibraryNotFound = "LIBRARY_NOT_FOUND",
  NoAgencyid = "NO_AGENCYID",
  ServiceNotLicensed = "SERVICE_NOT_LICENSED",
  ServiceUnavailable = "SERVICE_UNAVAILABLE"
}

export enum ReviewElementTypeEnum {
  Abstract = "ABSTRACT",
  AcquisitionRecommendations = "ACQUISITION_RECOMMENDATIONS",
  Audience = "AUDIENCE",
  Conclusion = "CONCLUSION",
  Description = "DESCRIPTION",
  Evaluation = "EVALUATION",
  SimilarMaterials = "SIMILAR_MATERIALS"
}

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

export type SortInput = {
  index: string;
  order: SortOrderEnum;
};

export enum SortOrderEnum {
  Asc = "ASC",
  Desc = "DESC"
}

export type SubmitOrderInput = {
  author?: string | null | undefined;
  authorOfComponent?: string | null | undefined;
  exactEdition?: boolean | null | undefined;
  /** expires is required to be iso 8601 dateTime eg. "2024-03-15T12:24:32Z" */
  expires?: string | null | undefined;
  key?: string | null | undefined;
  orderType?: OrderTypeEnum | null | undefined;
  pagination?: string | null | undefined;
  pickUpBranch: string;
  pids: Array<string>;
  publicationDate?: string | null | undefined;
  publicationDateOfComponent?: string | null | undefined;
  title?: string | null | undefined;
  titleOfComponent?: string | null | undefined;
  userParameters: SubmitOrderUserParametersInput;
  volume?: string | null | undefined;
};

export enum SubmitOrderStatusEnum {
  /** Authentication error */
  AuthenticationError = "AUTHENTICATION_ERROR",
  /** Borchk: User is blocked by agency */
  BorchkUserBlockedByAgency = "BORCHK_USER_BLOCKED_BY_AGENCY",
  /** Borchk: User could not be verified */
  BorchkUserNotVerified = "BORCHK_USER_NOT_VERIFIED",
  /** Borchk: User is no longer loaner at the provided pickupbranch */
  BorchkUserNoLongerExistOnAgency = "BORCHK_USER_NO_LONGER_EXIST_ON_AGENCY",
  /** Pincode was not found in arguments */
  ErrorMissingPincode = "ERROR_MISSING_PINCODE",
  /** Order does not validate */
  InvalidOrder = "INVALID_ORDER",
  /** Item not available at pickupAgency, item localised for ILL */
  NotOwnedIllLoc = "NOT_OWNED_ILL_LOC",
  /** Item not available at pickupAgency, item not localised for ILL */
  NotOwnedNoIllLoc = "NOT_OWNED_NO_ILL_LOC",
  /** Item not available at pickupAgency, ILL of mediumType not accepted */
  NotOwnedWrongIllMediumtype = "NOT_OWNED_WRONG_ILL_MEDIUMTYPE",
  /** ServiceRequester is obligatory */
  NoServicerequester = "NO_SERVICEREQUESTER",
  /** Error sending order to ORS */
  OrsError = "ORS_ERROR",
  /** Item available at pickupAgency, order accepted */
  OwnedAccepted = "OWNED_ACCEPTED",
  /** Item available at pickupAgency, item may be ordered through the library's catalogue */
  OwnedOwnCatalogue = "OWNED_OWN_CATALOGUE",
  /** Item available at pickupAgency, order of mediumType not accepted */
  OwnedWrongMediumtype = "OWNED_WRONG_MEDIUMTYPE",
  /** Service unavailable */
  ServiceUnavailable = "SERVICE_UNAVAILABLE",
  /** Unknown error occured, status is unknown */
  UnknownError = "UNKNOWN_ERROR",
  /** PickupAgency not found */
  UnknownPickupagency = "UNKNOWN_PICKUPAGENCY",
  /** User not found */
  UnknownUser = "UNKNOWN_USER"
}

export type SubmitOrderUserParametersInput = {
  barcode?: string | null | undefined;
  cardno?: string | null | undefined;
  cpr?: string | null | undefined;
  customId?: string | null | undefined;
  pincode?: string | null | undefined;
  userAddress?: string | null | undefined;
  userDateOfBirth?: string | null | undefined;
  userId?: string | null | undefined;
  userMail?: string | null | undefined;
  userName?: string | null | undefined;
  userTelephone?: string | null | undefined;
};

export enum SuggestionTypeEnum {
  Composit = "COMPOSIT",
  Creator = "CREATOR",
  Subject = "SUBJECT",
  Title = "TITLE"
}

export enum WorkTypeEnum {
  Analysis = "ANALYSIS",
  Article = "ARTICLE",
  Bookdescription = "BOOKDESCRIPTION",
  Game = "GAME",
  Literature = "LITERATURE",
  Map = "MAP",
  Movie = "MOVIE",
  Music = "MUSIC",
  Other = "OTHER",
  Periodica = "PERIODICA",
  Portrait = "PORTRAIT",
  Review = "REVIEW",
  Sheetmusic = "SHEETMUSIC",
  Track = "TRACK"
}

export type ComplexFacetSearchQueryVariables = Exact<{
  cql: string;
  facets?: ComplexSearchFacetsInput | null | undefined;
  filters?: ComplexSearchFiltersInput | null | undefined;
}>;

export type ComplexFacetSearchQuery = {
  complexSearch: {
    facets: Array<{
      name: string | null;
      values: Array<{ key: string; score: number }> | null;
    }> | null;
  };
};

export type ComplexSearchFacetValueFieldsFragment = {
  key: string;
  score: number;
};

export type ComplexSuggestQueryVariables = Exact<{
  q: string;
  type: ComplexSuggestionTypeEnum;
}>;

export type ComplexSuggestQuery = {
  complexSuggest: {
    result: Array<{ type: string; term: string; traceId: string }>;
  };
};

export type GetDashboardBlueRecommendationsQueryVariables = Exact<{
  firstId: string;
  secondId: string;
  thirdId: string;
  limit: number;
}>;

export type GetDashboardBlueRecommendationsQuery = {
  first: {
    result: Array<{
      work: {
        workId: string;
        manifestations: {
          all: Array<{
            materialTypes: Array<{
              materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum };
              materialTypeSpecific: { display: string };
            }>;
            access: Array<
              | { __typename: "AccessUrl" }
              | { __typename: "DigitalArticleService" }
              | { __typename: "Ereol"; canAlwaysBeLoaned: boolean }
              | { __typename: "InfomediaService" }
              | { __typename: "InterLibraryLoan" }
              | { __typename: "Publizon" }
              | { __typename: "RetrieverService" }
            >;
          }>;
          bestRepresentation: {
            cover: { large: { url: string | null } | null };
          };
        };
        titles: { full: Array<string> };
        creators: Array<{ display: string } | { display: string }>;
      };
    }>;
  };
  second: {
    result: Array<{
      work: {
        workId: string;
        manifestations: {
          all: Array<{
            materialTypes: Array<{
              materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum };
              materialTypeSpecific: { display: string };
            }>;
            access: Array<
              | { __typename: "AccessUrl" }
              | { __typename: "DigitalArticleService" }
              | { __typename: "Ereol"; canAlwaysBeLoaned: boolean }
              | { __typename: "InfomediaService" }
              | { __typename: "InterLibraryLoan" }
              | { __typename: "Publizon" }
              | { __typename: "RetrieverService" }
            >;
          }>;
          bestRepresentation: {
            cover: { large: { url: string | null } | null };
          };
        };
        titles: { full: Array<string> };
        creators: Array<{ display: string } | { display: string }>;
      };
    }>;
  };
  third: {
    result: Array<{
      work: {
        workId: string;
        manifestations: {
          all: Array<{
            materialTypes: Array<{
              materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum };
              materialTypeSpecific: { display: string };
            }>;
            access: Array<
              | { __typename: "AccessUrl" }
              | { __typename: "DigitalArticleService" }
              | { __typename: "Ereol"; canAlwaysBeLoaned: boolean }
              | { __typename: "InfomediaService" }
              | { __typename: "InterLibraryLoan" }
              | { __typename: "Publizon" }
              | { __typename: "RetrieverService" }
            >;
          }>;
          bestRepresentation: {
            cover: { large: { url: string | null } | null };
          };
        };
        titles: { full: Array<string> };
        creators: Array<{ display: string } | { display: string }>;
      };
    }>;
  };
};

export type DashboardBlueRecommendationWorkFragment = {
  workId: string;
  manifestations: {
    all: Array<{
      materialTypes: Array<{
        materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum };
        materialTypeSpecific: { display: string };
      }>;
      access: Array<
        | { __typename: "AccessUrl" }
        | { __typename: "DigitalArticleService" }
        | { __typename: "Ereol"; canAlwaysBeLoaned: boolean }
        | { __typename: "InfomediaService" }
        | { __typename: "InterLibraryLoan" }
        | { __typename: "Publizon" }
        | { __typename: "RetrieverService" }
      >;
    }>;
    bestRepresentation: { cover: { large: { url: string | null } | null } };
  };
  titles: { full: Array<string> };
  creators: Array<{ display: string } | { display: string }>;
};

export type GetDashboardRecommendationSourceQueryVariables = Exact<{
  faust?: string | null | undefined;
  id?: string | null | undefined;
}>;

export type GetDashboardRecommendationSourceQuery = {
  work: { workId: string; titles: { full: Array<string> } } | null;
};

export type GetDashboardRecommendationSourceByIsbnQueryVariables = Exact<{
  cql: string;
}>;

export type GetDashboardRecommendationSourceByIsbnQuery = {
  complexSearch: {
    works: Array<{ workId: string; titles: { full: Array<string> } }>;
  };
};

export type GetDashboardRecommendationsQueryVariables = Exact<{
  id: string;
  limit: number;
}>;

export type GetDashboardRecommendationsQuery = {
  recommend: {
    result: Array<{
      work: {
        workId: string;
        titles: { full: Array<string> };
        creators: Array<{ display: string } | { display: string }>;
        manifestations: {
          bestRepresentation: {
            cover: { large: { url: string | null } | null };
          };
        };
      };
    }>;
  };
};

export type DashboardRecommendationWorkFragment = {
  workId: string;
  titles: { full: Array<string> };
  creators: Array<{ display: string } | { display: string }>;
  manifestations: {
    bestRepresentation: { cover: { large: { url: string | null } | null } };
  };
};

export type GetSmallWorkQueryVariables = Exact<{
  id: string;
}>;

export type GetSmallWorkQuery = {
  work: {
    workId: string;
    abstract: Array<string> | null;
    genreAndForm: Array<string>;
    titles: {
      full: Array<string>;
      original: Array<string> | null;
      titlePlusLanguage: string | null;
    };
    creators: Array<
      | { __typename: "Corporation"; display: string }
      | { __typename: "Person"; display: string }
    >;
    series: Array<{
      title: string;
      seriesId: string | null;
      isPopular: boolean | null;
      numberInSeries: string | null;
      readThisFirst: boolean | null;
      readThisWhenever: boolean | null;
    }>;
    materialTypes: Array<{
      materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum };
      materialTypeSpecific: { display: string };
    }>;
    workYear: { year: number | null } | null;
    manifestations: {
      all: Array<{
        pid: string;
        genreAndForm: Array<string>;
        source: Array<string>;
        publisher: Array<string>;
        subjects: {
          all: Array<
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
          >;
        };
        titles: { main: Array<string>; original: Array<string> | null };
        fictionNonfiction: {
          display: string;
          code: FictionNonfictionCodeEnum;
        } | null;
        materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
        creators: Array<
          | { __typename: "Corporation"; display: string }
          | { __typename: "Person"; display: string }
        >;
        identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
        contributors: Array<
          | {
              display: string;
              roles: Array<{ function: { singular: string } }>;
            }
          | {
              display: string;
              roles: Array<{ function: { singular: string } }>;
            }
        >;
        contents: Array<{
          heading: string;
          type: ContentsEntityEnum;
          raw: string | null;
          entries: Array<{
            contributors: Array<string> | null;
            playingTime: string | null;
            title: { display: string };
            creators: {
              persons: Array<{
                display: string;
                firstName: string | null;
                lastName: string | null;
                attributeToName: string | null;
              }> | null;
              corporations: Array<{
                display: string;
                main: string | null;
              }> | null;
            } | null;
            sublevel: Array<{
              contributors: Array<string> | null;
              playingTime: string | null;
              title: { display: string };
              sublevel: Array<{
                contributors: Array<string> | null;
                playingTime: string | null;
                title: { display: string };
              }> | null;
            }> | null;
          }> | null;
        }> | null;
        edition: {
          summary: string;
          publicationYear: { display: string } | null;
        } | null;
        dateFirstEdition: { display: string; year: number | null } | null;
        audience: {
          generalAudience: Array<string>;
          ages: Array<{ display: string }>;
          childrenOrAdults: Array<{
            display: string;
            code: ChildOrAdultCodeEnum;
          }>;
        } | null;
        notes: Array<{ display: Array<string> }>;
        languages: {
          notes: Array<string> | null;
          main: Array<{ display: string; iso639Set1: string }> | null;
        } | null;
        physicalDescription: {
          summaryFull: string | null;
          numberOfPages: number | null;
        } | null;
        hostPublication: { summary: string } | null;
        accessTypes: Array<{ code: AccessTypeCodeEnum }>;
        access: Array<
          | {
              __typename: "AccessUrl";
              origin: string;
              url: string;
              loginRequired: boolean;
              status: LinkStatusEnum;
            }
          | { __typename: "DigitalArticleService"; issn: string }
          | {
              __typename: "Ereol";
              origin: string;
              url: string;
              canAlwaysBeLoaned: boolean;
            }
          | { __typename: "InfomediaService" }
          | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
          | { __typename: "Publizon" }
          | { __typename: "RetrieverService"; id: string }
        >;
        shelfmark: { postfix: string | null; shelfmark: string } | null;
        workYear: { year: number | null } | null;
        catalogueCodes: {
          nationalBibliography: Array<string>;
          otherCatalogues: Array<string>;
        };
      }>;
      latest: {
        pid: string;
        genreAndForm: Array<string>;
        source: Array<string>;
        publisher: Array<string>;
        subjects: {
          all: Array<
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
          >;
        };
        titles: { main: Array<string>; original: Array<string> | null };
        fictionNonfiction: {
          display: string;
          code: FictionNonfictionCodeEnum;
        } | null;
        materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
        creators: Array<
          | { __typename: "Corporation"; display: string }
          | { __typename: "Person"; display: string }
        >;
        identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
        contributors: Array<
          | {
              display: string;
              roles: Array<{ function: { singular: string } }>;
            }
          | {
              display: string;
              roles: Array<{ function: { singular: string } }>;
            }
        >;
        contents: Array<{
          heading: string;
          type: ContentsEntityEnum;
          raw: string | null;
          entries: Array<{
            contributors: Array<string> | null;
            playingTime: string | null;
            title: { display: string };
            creators: {
              persons: Array<{
                display: string;
                firstName: string | null;
                lastName: string | null;
                attributeToName: string | null;
              }> | null;
              corporations: Array<{
                display: string;
                main: string | null;
              }> | null;
            } | null;
            sublevel: Array<{
              contributors: Array<string> | null;
              playingTime: string | null;
              title: { display: string };
              sublevel: Array<{
                contributors: Array<string> | null;
                playingTime: string | null;
                title: { display: string };
              }> | null;
            }> | null;
          }> | null;
        }> | null;
        edition: {
          summary: string;
          publicationYear: { display: string } | null;
        } | null;
        dateFirstEdition: { display: string; year: number | null } | null;
        audience: {
          generalAudience: Array<string>;
          ages: Array<{ display: string }>;
          childrenOrAdults: Array<{
            display: string;
            code: ChildOrAdultCodeEnum;
          }>;
        } | null;
        notes: Array<{ display: Array<string> }>;
        languages: {
          notes: Array<string> | null;
          main: Array<{ display: string; iso639Set1: string }> | null;
        } | null;
        physicalDescription: {
          summaryFull: string | null;
          numberOfPages: number | null;
        } | null;
        hostPublication: { summary: string } | null;
        accessTypes: Array<{ code: AccessTypeCodeEnum }>;
        access: Array<
          | {
              __typename: "AccessUrl";
              origin: string;
              url: string;
              loginRequired: boolean;
              status: LinkStatusEnum;
            }
          | { __typename: "DigitalArticleService"; issn: string }
          | {
              __typename: "Ereol";
              origin: string;
              url: string;
              canAlwaysBeLoaned: boolean;
            }
          | { __typename: "InfomediaService" }
          | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
          | { __typename: "Publizon" }
          | { __typename: "RetrieverService"; id: string }
        >;
        shelfmark: { postfix: string | null; shelfmark: string } | null;
        workYear: { year: number | null } | null;
        catalogueCodes: {
          nationalBibliography: Array<string>;
          otherCatalogues: Array<string>;
        };
      };
      bestRepresentation: {
        pid: string;
        genreAndForm: Array<string>;
        source: Array<string>;
        publisher: Array<string>;
        subjects: {
          all: Array<
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
          >;
        };
        titles: { main: Array<string>; original: Array<string> | null };
        fictionNonfiction: {
          display: string;
          code: FictionNonfictionCodeEnum;
        } | null;
        materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
        creators: Array<
          | { __typename: "Corporation"; display: string }
          | { __typename: "Person"; display: string }
        >;
        identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
        contributors: Array<
          | {
              display: string;
              roles: Array<{ function: { singular: string } }>;
            }
          | {
              display: string;
              roles: Array<{ function: { singular: string } }>;
            }
        >;
        contents: Array<{
          heading: string;
          type: ContentsEntityEnum;
          raw: string | null;
          entries: Array<{
            contributors: Array<string> | null;
            playingTime: string | null;
            title: { display: string };
            creators: {
              persons: Array<{
                display: string;
                firstName: string | null;
                lastName: string | null;
                attributeToName: string | null;
              }> | null;
              corporations: Array<{
                display: string;
                main: string | null;
              }> | null;
            } | null;
            sublevel: Array<{
              contributors: Array<string> | null;
              playingTime: string | null;
              title: { display: string };
              sublevel: Array<{
                contributors: Array<string> | null;
                playingTime: string | null;
                title: { display: string };
              }> | null;
            }> | null;
          }> | null;
        }> | null;
        edition: {
          summary: string;
          publicationYear: { display: string } | null;
        } | null;
        dateFirstEdition: { display: string; year: number | null } | null;
        audience: {
          generalAudience: Array<string>;
          ages: Array<{ display: string }>;
          childrenOrAdults: Array<{
            display: string;
            code: ChildOrAdultCodeEnum;
          }>;
        } | null;
        notes: Array<{ display: Array<string> }>;
        languages: {
          notes: Array<string> | null;
          main: Array<{ display: string; iso639Set1: string }> | null;
        } | null;
        physicalDescription: {
          summaryFull: string | null;
          numberOfPages: number | null;
        } | null;
        hostPublication: { summary: string } | null;
        accessTypes: Array<{ code: AccessTypeCodeEnum }>;
        access: Array<
          | {
              __typename: "AccessUrl";
              origin: string;
              url: string;
              loginRequired: boolean;
              status: LinkStatusEnum;
            }
          | { __typename: "DigitalArticleService"; issn: string }
          | {
              __typename: "Ereol";
              origin: string;
              url: string;
              canAlwaysBeLoaned: boolean;
            }
          | { __typename: "InfomediaService" }
          | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
          | { __typename: "Publizon" }
          | { __typename: "RetrieverService"; id: string }
        >;
        shelfmark: { postfix: string | null; shelfmark: string } | null;
        workYear: { year: number | null } | null;
        catalogueCodes: {
          nationalBibliography: Array<string>;
          otherCatalogues: Array<string>;
        };
      };
    };
  } | null;
};

export type ManifestationBasicDetailsFragment = {
  pid: string;
  abstract: Array<string>;
  titles: { full: Array<string> };
  materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
  creators: Array<{ display: string } | { display: string }>;
  edition: { publicationYear: { display: string } | null } | null;
  series: Array<{ title: string; numberInSeries: string | null }>;
  languages: {
    main: Array<{ display: string; iso639Set1: string }> | null;
  } | null;
};

export type GetManifestationViaMaterialByFaustQueryVariables = Exact<{
  faust: string;
}>;

export type GetManifestationViaMaterialByFaustQuery = {
  manifestation: {
    pid: string;
    abstract: Array<string>;
    titles: { full: Array<string> };
    materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
    creators: Array<{ display: string } | { display: string }>;
    edition: { publicationYear: { display: string } | null } | null;
    series: Array<{ title: string; numberInSeries: string | null }>;
    languages: {
      main: Array<{ display: string; iso639Set1: string }> | null;
    } | null;
  } | null;
};

export type GetManifestationViaBestRepresentationByFaustQueryVariables = Exact<{
  faust: string;
}>;

export type GetManifestationViaBestRepresentationByFaustQuery = {
  manifestation: {
    ownerWork: {
      manifestations: {
        bestRepresentation: {
          pid: string;
          abstract: Array<string>;
          titles: { full: Array<string> };
          materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
          creators: Array<{ display: string } | { display: string }>;
          edition: { publicationYear: { display: string } | null } | null;
          series: Array<{ title: string; numberInSeries: string | null }>;
          languages: {
            main: Array<{ display: string; iso639Set1: string }> | null;
          } | null;
        };
      };
    };
  } | null;
};

export type GetMaterialQueryVariables = Exact<{
  wid: string;
}>;

export type GetMaterialQuery = {
  work: {
    workId: string;
    abstract: Array<string> | null;
    genreAndForm: Array<string>;
    series: Array<{
      title: string;
      seriesId: string | null;
      isPopular: boolean | null;
      numberInSeries: string | null;
      readThisFirst: boolean | null;
      readThisWhenever: boolean | null;
      members: Array<{
        numberInSeries: string | null;
        work: { workId: string; titles: { main: Array<string> } };
      }>;
    }>;
    mainLanguages: Array<{ display: string; iso639Set1: string }>;
    subjects: {
      all: Array<
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
      >;
      dbcVerified: Array<
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
      >;
    };
    fictionNonfiction: {
      display: string;
      code: FictionNonfictionCodeEnum;
    } | null;
    dk5MainEntry: { display: string; code: string } | null;
    relations: {
      hasReview: Array<{ pid: string }>;
      hasAdaptation: Array<{
        ownerWork: {
          workId: string;
          workTypes: Array<WorkTypeEnum>;
          titles: { main: Array<string> };
        };
      }>;
    };
    titles: {
      full: Array<string>;
      original: Array<string> | null;
      titlePlusLanguage: string | null;
    };
    creators: Array<
      | { __typename: "Corporation"; display: string }
      | { __typename: "Person"; display: string }
    >;
    materialTypes: Array<{
      materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum };
      materialTypeSpecific: { display: string };
    }>;
    workYear: { year: number | null } | null;
    manifestations: {
      all: Array<{
        pid: string;
        genreAndForm: Array<string>;
        source: Array<string>;
        publisher: Array<string>;
        subjects: {
          all: Array<
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
          >;
        };
        titles: { main: Array<string>; original: Array<string> | null };
        fictionNonfiction: {
          display: string;
          code: FictionNonfictionCodeEnum;
        } | null;
        materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
        creators: Array<
          | { __typename: "Corporation"; display: string }
          | { __typename: "Person"; display: string }
        >;
        identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
        contributors: Array<
          | {
              display: string;
              roles: Array<{ function: { singular: string } }>;
            }
          | {
              display: string;
              roles: Array<{ function: { singular: string } }>;
            }
        >;
        contents: Array<{
          heading: string;
          type: ContentsEntityEnum;
          raw: string | null;
          entries: Array<{
            contributors: Array<string> | null;
            playingTime: string | null;
            title: { display: string };
            creators: {
              persons: Array<{
                display: string;
                firstName: string | null;
                lastName: string | null;
                attributeToName: string | null;
              }> | null;
              corporations: Array<{
                display: string;
                main: string | null;
              }> | null;
            } | null;
            sublevel: Array<{
              contributors: Array<string> | null;
              playingTime: string | null;
              title: { display: string };
              sublevel: Array<{
                contributors: Array<string> | null;
                playingTime: string | null;
                title: { display: string };
              }> | null;
            }> | null;
          }> | null;
        }> | null;
        edition: {
          summary: string;
          publicationYear: { display: string } | null;
        } | null;
        dateFirstEdition: { display: string; year: number | null } | null;
        audience: {
          generalAudience: Array<string>;
          ages: Array<{ display: string }>;
          childrenOrAdults: Array<{
            display: string;
            code: ChildOrAdultCodeEnum;
          }>;
        } | null;
        notes: Array<{ display: Array<string> }>;
        languages: {
          notes: Array<string> | null;
          main: Array<{ display: string; iso639Set1: string }> | null;
        } | null;
        physicalDescription: {
          summaryFull: string | null;
          numberOfPages: number | null;
        } | null;
        hostPublication: { summary: string } | null;
        accessTypes: Array<{ code: AccessTypeCodeEnum }>;
        access: Array<
          | {
              __typename: "AccessUrl";
              origin: string;
              url: string;
              loginRequired: boolean;
              status: LinkStatusEnum;
            }
          | { __typename: "DigitalArticleService"; issn: string }
          | {
              __typename: "Ereol";
              origin: string;
              url: string;
              canAlwaysBeLoaned: boolean;
            }
          | { __typename: "InfomediaService" }
          | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
          | { __typename: "Publizon" }
          | { __typename: "RetrieverService"; id: string }
        >;
        shelfmark: { postfix: string | null; shelfmark: string } | null;
        workYear: { year: number | null } | null;
        catalogueCodes: {
          nationalBibliography: Array<string>;
          otherCatalogues: Array<string>;
        };
      }>;
      latest: {
        pid: string;
        genreAndForm: Array<string>;
        source: Array<string>;
        publisher: Array<string>;
        subjects: {
          all: Array<
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
          >;
        };
        titles: { main: Array<string>; original: Array<string> | null };
        fictionNonfiction: {
          display: string;
          code: FictionNonfictionCodeEnum;
        } | null;
        materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
        creators: Array<
          | { __typename: "Corporation"; display: string }
          | { __typename: "Person"; display: string }
        >;
        identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
        contributors: Array<
          | {
              display: string;
              roles: Array<{ function: { singular: string } }>;
            }
          | {
              display: string;
              roles: Array<{ function: { singular: string } }>;
            }
        >;
        contents: Array<{
          heading: string;
          type: ContentsEntityEnum;
          raw: string | null;
          entries: Array<{
            contributors: Array<string> | null;
            playingTime: string | null;
            title: { display: string };
            creators: {
              persons: Array<{
                display: string;
                firstName: string | null;
                lastName: string | null;
                attributeToName: string | null;
              }> | null;
              corporations: Array<{
                display: string;
                main: string | null;
              }> | null;
            } | null;
            sublevel: Array<{
              contributors: Array<string> | null;
              playingTime: string | null;
              title: { display: string };
              sublevel: Array<{
                contributors: Array<string> | null;
                playingTime: string | null;
                title: { display: string };
              }> | null;
            }> | null;
          }> | null;
        }> | null;
        edition: {
          summary: string;
          publicationYear: { display: string } | null;
        } | null;
        dateFirstEdition: { display: string; year: number | null } | null;
        audience: {
          generalAudience: Array<string>;
          ages: Array<{ display: string }>;
          childrenOrAdults: Array<{
            display: string;
            code: ChildOrAdultCodeEnum;
          }>;
        } | null;
        notes: Array<{ display: Array<string> }>;
        languages: {
          notes: Array<string> | null;
          main: Array<{ display: string; iso639Set1: string }> | null;
        } | null;
        physicalDescription: {
          summaryFull: string | null;
          numberOfPages: number | null;
        } | null;
        hostPublication: { summary: string } | null;
        accessTypes: Array<{ code: AccessTypeCodeEnum }>;
        access: Array<
          | {
              __typename: "AccessUrl";
              origin: string;
              url: string;
              loginRequired: boolean;
              status: LinkStatusEnum;
            }
          | { __typename: "DigitalArticleService"; issn: string }
          | {
              __typename: "Ereol";
              origin: string;
              url: string;
              canAlwaysBeLoaned: boolean;
            }
          | { __typename: "InfomediaService" }
          | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
          | { __typename: "Publizon" }
          | { __typename: "RetrieverService"; id: string }
        >;
        shelfmark: { postfix: string | null; shelfmark: string } | null;
        workYear: { year: number | null } | null;
        catalogueCodes: {
          nationalBibliography: Array<string>;
          otherCatalogues: Array<string>;
        };
      };
      bestRepresentation: {
        pid: string;
        genreAndForm: Array<string>;
        source: Array<string>;
        publisher: Array<string>;
        subjects: {
          all: Array<
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
          >;
        };
        titles: { main: Array<string>; original: Array<string> | null };
        fictionNonfiction: {
          display: string;
          code: FictionNonfictionCodeEnum;
        } | null;
        materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
        creators: Array<
          | { __typename: "Corporation"; display: string }
          | { __typename: "Person"; display: string }
        >;
        identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
        contributors: Array<
          | {
              display: string;
              roles: Array<{ function: { singular: string } }>;
            }
          | {
              display: string;
              roles: Array<{ function: { singular: string } }>;
            }
        >;
        contents: Array<{
          heading: string;
          type: ContentsEntityEnum;
          raw: string | null;
          entries: Array<{
            contributors: Array<string> | null;
            playingTime: string | null;
            title: { display: string };
            creators: {
              persons: Array<{
                display: string;
                firstName: string | null;
                lastName: string | null;
                attributeToName: string | null;
              }> | null;
              corporations: Array<{
                display: string;
                main: string | null;
              }> | null;
            } | null;
            sublevel: Array<{
              contributors: Array<string> | null;
              playingTime: string | null;
              title: { display: string };
              sublevel: Array<{
                contributors: Array<string> | null;
                playingTime: string | null;
                title: { display: string };
              }> | null;
            }> | null;
          }> | null;
        }> | null;
        edition: {
          summary: string;
          publicationYear: { display: string } | null;
        } | null;
        dateFirstEdition: { display: string; year: number | null } | null;
        audience: {
          generalAudience: Array<string>;
          ages: Array<{ display: string }>;
          childrenOrAdults: Array<{
            display: string;
            code: ChildOrAdultCodeEnum;
          }>;
        } | null;
        notes: Array<{ display: Array<string> }>;
        languages: {
          notes: Array<string> | null;
          main: Array<{ display: string; iso639Set1: string }> | null;
        } | null;
        physicalDescription: {
          summaryFull: string | null;
          numberOfPages: number | null;
        } | null;
        hostPublication: { summary: string } | null;
        accessTypes: Array<{ code: AccessTypeCodeEnum }>;
        access: Array<
          | {
              __typename: "AccessUrl";
              origin: string;
              url: string;
              loginRequired: boolean;
              status: LinkStatusEnum;
            }
          | { __typename: "DigitalArticleService"; issn: string }
          | {
              __typename: "Ereol";
              origin: string;
              url: string;
              canAlwaysBeLoaned: boolean;
            }
          | { __typename: "InfomediaService" }
          | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
          | { __typename: "Publizon" }
          | { __typename: "RetrieverService"; id: string }
        >;
        shelfmark: { postfix: string | null; shelfmark: string } | null;
        workYear: { year: number | null } | null;
        catalogueCodes: {
          nationalBibliography: Array<string>;
          otherCatalogues: Array<string>;
        };
      };
    };
  } | null;
};

export type GetMaterialGloballyQueryVariables = Exact<{
  wid: string;
}>;

export type GetMaterialGloballyQuery = {
  work: {
    workId: string;
    abstract: Array<string> | null;
    genreAndForm: Array<string>;
    series: Array<{
      title: string;
      seriesId: string | null;
      isPopular: boolean | null;
      numberInSeries: string | null;
      readThisFirst: boolean | null;
      readThisWhenever: boolean | null;
      members: Array<{
        numberInSeries: string | null;
        work: { workId: string; titles: { main: Array<string> } };
      }>;
    }>;
    mainLanguages: Array<{ display: string; iso639Set1: string }>;
    subjects: {
      all: Array<
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
      >;
      dbcVerified: Array<
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
      >;
    };
    fictionNonfiction: {
      display: string;
      code: FictionNonfictionCodeEnum;
    } | null;
    dk5MainEntry: { display: string; code: string } | null;
    relations: {
      hasReview: Array<{ pid: string }>;
      hasAdaptation: Array<{
        ownerWork: {
          workId: string;
          workTypes: Array<WorkTypeEnum>;
          titles: { main: Array<string> };
        };
      }>;
    };
    titles: {
      full: Array<string>;
      original: Array<string> | null;
      titlePlusLanguage: string | null;
    };
    creators: Array<
      | { __typename: "Corporation"; display: string }
      | { __typename: "Person"; display: string }
    >;
    materialTypes: Array<{
      materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum };
      materialTypeSpecific: { display: string };
    }>;
    workYear: { year: number | null } | null;
    manifestations: {
      all: Array<{
        pid: string;
        genreAndForm: Array<string>;
        source: Array<string>;
        publisher: Array<string>;
        subjects: {
          all: Array<
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
          >;
        };
        titles: { main: Array<string>; original: Array<string> | null };
        fictionNonfiction: {
          display: string;
          code: FictionNonfictionCodeEnum;
        } | null;
        materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
        creators: Array<
          | { __typename: "Corporation"; display: string }
          | { __typename: "Person"; display: string }
        >;
        identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
        contributors: Array<
          | {
              display: string;
              roles: Array<{ function: { singular: string } }>;
            }
          | {
              display: string;
              roles: Array<{ function: { singular: string } }>;
            }
        >;
        contents: Array<{
          heading: string;
          type: ContentsEntityEnum;
          raw: string | null;
          entries: Array<{
            contributors: Array<string> | null;
            playingTime: string | null;
            title: { display: string };
            creators: {
              persons: Array<{
                display: string;
                firstName: string | null;
                lastName: string | null;
                attributeToName: string | null;
              }> | null;
              corporations: Array<{
                display: string;
                main: string | null;
              }> | null;
            } | null;
            sublevel: Array<{
              contributors: Array<string> | null;
              playingTime: string | null;
              title: { display: string };
              sublevel: Array<{
                contributors: Array<string> | null;
                playingTime: string | null;
                title: { display: string };
              }> | null;
            }> | null;
          }> | null;
        }> | null;
        edition: {
          summary: string;
          publicationYear: { display: string } | null;
        } | null;
        dateFirstEdition: { display: string; year: number | null } | null;
        audience: {
          generalAudience: Array<string>;
          ages: Array<{ display: string }>;
          childrenOrAdults: Array<{
            display: string;
            code: ChildOrAdultCodeEnum;
          }>;
        } | null;
        notes: Array<{ display: Array<string> }>;
        languages: {
          notes: Array<string> | null;
          main: Array<{ display: string; iso639Set1: string }> | null;
        } | null;
        physicalDescription: {
          summaryFull: string | null;
          numberOfPages: number | null;
        } | null;
        hostPublication: { summary: string } | null;
        accessTypes: Array<{ code: AccessTypeCodeEnum }>;
        access: Array<
          | {
              __typename: "AccessUrl";
              origin: string;
              url: string;
              loginRequired: boolean;
              status: LinkStatusEnum;
            }
          | { __typename: "DigitalArticleService"; issn: string }
          | {
              __typename: "Ereol";
              origin: string;
              url: string;
              canAlwaysBeLoaned: boolean;
            }
          | { __typename: "InfomediaService" }
          | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
          | { __typename: "Publizon" }
          | { __typename: "RetrieverService"; id: string }
        >;
        shelfmark: { postfix: string | null; shelfmark: string } | null;
        workYear: { year: number | null } | null;
        catalogueCodes: {
          nationalBibliography: Array<string>;
          otherCatalogues: Array<string>;
        };
      }>;
      latest: {
        pid: string;
        genreAndForm: Array<string>;
        source: Array<string>;
        publisher: Array<string>;
        subjects: {
          all: Array<
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
          >;
        };
        titles: { main: Array<string>; original: Array<string> | null };
        fictionNonfiction: {
          display: string;
          code: FictionNonfictionCodeEnum;
        } | null;
        materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
        creators: Array<
          | { __typename: "Corporation"; display: string }
          | { __typename: "Person"; display: string }
        >;
        identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
        contributors: Array<
          | {
              display: string;
              roles: Array<{ function: { singular: string } }>;
            }
          | {
              display: string;
              roles: Array<{ function: { singular: string } }>;
            }
        >;
        contents: Array<{
          heading: string;
          type: ContentsEntityEnum;
          raw: string | null;
          entries: Array<{
            contributors: Array<string> | null;
            playingTime: string | null;
            title: { display: string };
            creators: {
              persons: Array<{
                display: string;
                firstName: string | null;
                lastName: string | null;
                attributeToName: string | null;
              }> | null;
              corporations: Array<{
                display: string;
                main: string | null;
              }> | null;
            } | null;
            sublevel: Array<{
              contributors: Array<string> | null;
              playingTime: string | null;
              title: { display: string };
              sublevel: Array<{
                contributors: Array<string> | null;
                playingTime: string | null;
                title: { display: string };
              }> | null;
            }> | null;
          }> | null;
        }> | null;
        edition: {
          summary: string;
          publicationYear: { display: string } | null;
        } | null;
        dateFirstEdition: { display: string; year: number | null } | null;
        audience: {
          generalAudience: Array<string>;
          ages: Array<{ display: string }>;
          childrenOrAdults: Array<{
            display: string;
            code: ChildOrAdultCodeEnum;
          }>;
        } | null;
        notes: Array<{ display: Array<string> }>;
        languages: {
          notes: Array<string> | null;
          main: Array<{ display: string; iso639Set1: string }> | null;
        } | null;
        physicalDescription: {
          summaryFull: string | null;
          numberOfPages: number | null;
        } | null;
        hostPublication: { summary: string } | null;
        accessTypes: Array<{ code: AccessTypeCodeEnum }>;
        access: Array<
          | {
              __typename: "AccessUrl";
              origin: string;
              url: string;
              loginRequired: boolean;
              status: LinkStatusEnum;
            }
          | { __typename: "DigitalArticleService"; issn: string }
          | {
              __typename: "Ereol";
              origin: string;
              url: string;
              canAlwaysBeLoaned: boolean;
            }
          | { __typename: "InfomediaService" }
          | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
          | { __typename: "Publizon" }
          | { __typename: "RetrieverService"; id: string }
        >;
        shelfmark: { postfix: string | null; shelfmark: string } | null;
        workYear: { year: number | null } | null;
        catalogueCodes: {
          nationalBibliography: Array<string>;
          otherCatalogues: Array<string>;
        };
      };
      bestRepresentation: {
        pid: string;
        genreAndForm: Array<string>;
        source: Array<string>;
        publisher: Array<string>;
        subjects: {
          all: Array<
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
            | { display: string }
          >;
        };
        titles: { main: Array<string>; original: Array<string> | null };
        fictionNonfiction: {
          display: string;
          code: FictionNonfictionCodeEnum;
        } | null;
        materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
        creators: Array<
          | { __typename: "Corporation"; display: string }
          | { __typename: "Person"; display: string }
        >;
        identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
        contributors: Array<
          | {
              display: string;
              roles: Array<{ function: { singular: string } }>;
            }
          | {
              display: string;
              roles: Array<{ function: { singular: string } }>;
            }
        >;
        contents: Array<{
          heading: string;
          type: ContentsEntityEnum;
          raw: string | null;
          entries: Array<{
            contributors: Array<string> | null;
            playingTime: string | null;
            title: { display: string };
            creators: {
              persons: Array<{
                display: string;
                firstName: string | null;
                lastName: string | null;
                attributeToName: string | null;
              }> | null;
              corporations: Array<{
                display: string;
                main: string | null;
              }> | null;
            } | null;
            sublevel: Array<{
              contributors: Array<string> | null;
              playingTime: string | null;
              title: { display: string };
              sublevel: Array<{
                contributors: Array<string> | null;
                playingTime: string | null;
                title: { display: string };
              }> | null;
            }> | null;
          }> | null;
        }> | null;
        edition: {
          summary: string;
          publicationYear: { display: string } | null;
        } | null;
        dateFirstEdition: { display: string; year: number | null } | null;
        audience: {
          generalAudience: Array<string>;
          ages: Array<{ display: string }>;
          childrenOrAdults: Array<{
            display: string;
            code: ChildOrAdultCodeEnum;
          }>;
        } | null;
        notes: Array<{ display: Array<string> }>;
        languages: {
          notes: Array<string> | null;
          main: Array<{ display: string; iso639Set1: string }> | null;
        } | null;
        physicalDescription: {
          summaryFull: string | null;
          numberOfPages: number | null;
        } | null;
        hostPublication: { summary: string } | null;
        accessTypes: Array<{ code: AccessTypeCodeEnum }>;
        access: Array<
          | {
              __typename: "AccessUrl";
              origin: string;
              url: string;
              loginRequired: boolean;
              status: LinkStatusEnum;
            }
          | { __typename: "DigitalArticleService"; issn: string }
          | {
              __typename: "Ereol";
              origin: string;
              url: string;
              canAlwaysBeLoaned: boolean;
            }
          | { __typename: "InfomediaService" }
          | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
          | { __typename: "Publizon" }
          | { __typename: "RetrieverService"; id: string }
        >;
        shelfmark: { postfix: string | null; shelfmark: string } | null;
        workYear: { year: number | null } | null;
        catalogueCodes: {
          nationalBibliography: Array<string>;
          otherCatalogues: Array<string>;
        };
      };
    };
  } | null;
};

export type GetRetrieverQueryVariables = Exact<{
  id: string;
}>;

export type GetRetrieverQuery = {
  retriever: {
    error: RetrieverErrorEnum | null;
    article: {
      headline: string | null;
      subHeadline: string | null;
      publishingDate: string | null;
      sourceName: string | null;
      fullTextHtml: string | null;
    } | null;
  };
};

export type GetReviewManifestationsQueryVariables = Exact<{
  pid: Array<string> | string;
}>;

export type GetReviewManifestationsQuery = {
  manifestations: Array<{
    pid: string;
    recordCreationDate: string;
    creators: Array<{ display: string } | { display: string }>;
    access: Array<
      | { __typename: "AccessUrl"; url: string; origin: string }
      | { __typename: "DigitalArticleService"; issn: string }
      | { __typename: "Ereol" }
      | { __typename: "InfomediaService" }
      | { __typename: "InterLibraryLoan" }
      | { __typename: "Publizon" }
      | { __typename: "RetrieverService"; id: string }
    >;
    edition: { publicationYear: { display: string } | null } | null;
    hostPublication: { title: string; issue: string | null } | null;
    physicalDescription: { summaryFull: string | null } | null;
    dateFirstEdition: { display: string } | null;
    workYear: { display: string } | null;
    review: {
      rating: string | null;
      reviewByLibrarians: Array<{
        content: string | null;
        heading: string | null;
        type: ReviewElementTypeEnum | null;
        manifestations: Array<{
          pid: string;
          titles: { main: Array<string> };
        } | null> | null;
      } | null> | null;
    } | null;
  } | null>;
};

export type OpenOrderMutationVariables = Exact<{
  input: SubmitOrderInput;
}>;

export type OpenOrderMutation = {
  submitOrder: {
    status: SubmitOrderStatusEnum;
    message: string | null;
    orderId: string | null;
  } | null;
};

export type RecommendFromFaustQueryVariables = Exact<{
  faust: string;
  limit: number;
}>;

export type RecommendFromFaustQuery = {
  recommend: {
    result: Array<{
      work: {
        workId: string;
        abstract: Array<string> | null;
        genreAndForm: Array<string>;
        titles: {
          full: Array<string>;
          original: Array<string> | null;
          titlePlusLanguage: string | null;
        };
        creators: Array<
          | { __typename: "Corporation"; display: string }
          | { __typename: "Person"; display: string }
        >;
        series: Array<{
          title: string;
          seriesId: string | null;
          isPopular: boolean | null;
          numberInSeries: string | null;
          readThisFirst: boolean | null;
          readThisWhenever: boolean | null;
        }>;
        materialTypes: Array<{
          materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum };
          materialTypeSpecific: { display: string };
        }>;
        workYear: { year: number | null } | null;
        manifestations: {
          all: Array<{
            pid: string;
            genreAndForm: Array<string>;
            source: Array<string>;
            publisher: Array<string>;
            subjects: {
              all: Array<
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
              >;
            };
            titles: { main: Array<string>; original: Array<string> | null };
            fictionNonfiction: {
              display: string;
              code: FictionNonfictionCodeEnum;
            } | null;
            materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
            creators: Array<
              | { __typename: "Corporation"; display: string }
              | { __typename: "Person"; display: string }
            >;
            identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
            contributors: Array<
              | {
                  display: string;
                  roles: Array<{ function: { singular: string } }>;
                }
              | {
                  display: string;
                  roles: Array<{ function: { singular: string } }>;
                }
            >;
            contents: Array<{
              heading: string;
              type: ContentsEntityEnum;
              raw: string | null;
              entries: Array<{
                contributors: Array<string> | null;
                playingTime: string | null;
                title: { display: string };
                creators: {
                  persons: Array<{
                    display: string;
                    firstName: string | null;
                    lastName: string | null;
                    attributeToName: string | null;
                  }> | null;
                  corporations: Array<{
                    display: string;
                    main: string | null;
                  }> | null;
                } | null;
                sublevel: Array<{
                  contributors: Array<string> | null;
                  playingTime: string | null;
                  title: { display: string };
                  sublevel: Array<{
                    contributors: Array<string> | null;
                    playingTime: string | null;
                    title: { display: string };
                  }> | null;
                }> | null;
              }> | null;
            }> | null;
            edition: {
              summary: string;
              publicationYear: { display: string } | null;
            } | null;
            dateFirstEdition: { display: string; year: number | null } | null;
            audience: {
              generalAudience: Array<string>;
              ages: Array<{ display: string }>;
              childrenOrAdults: Array<{
                display: string;
                code: ChildOrAdultCodeEnum;
              }>;
            } | null;
            notes: Array<{ display: Array<string> }>;
            languages: {
              notes: Array<string> | null;
              main: Array<{ display: string; iso639Set1: string }> | null;
            } | null;
            physicalDescription: {
              summaryFull: string | null;
              numberOfPages: number | null;
            } | null;
            hostPublication: { summary: string } | null;
            accessTypes: Array<{ code: AccessTypeCodeEnum }>;
            access: Array<
              | {
                  __typename: "AccessUrl";
                  origin: string;
                  url: string;
                  loginRequired: boolean;
                  status: LinkStatusEnum;
                }
              | { __typename: "DigitalArticleService"; issn: string }
              | {
                  __typename: "Ereol";
                  origin: string;
                  url: string;
                  canAlwaysBeLoaned: boolean;
                }
              | { __typename: "InfomediaService" }
              | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
              | { __typename: "Publizon" }
              | { __typename: "RetrieverService"; id: string }
            >;
            shelfmark: { postfix: string | null; shelfmark: string } | null;
            workYear: { year: number | null } | null;
            catalogueCodes: {
              nationalBibliography: Array<string>;
              otherCatalogues: Array<string>;
            };
          }>;
          latest: {
            pid: string;
            genreAndForm: Array<string>;
            source: Array<string>;
            publisher: Array<string>;
            subjects: {
              all: Array<
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
              >;
            };
            titles: { main: Array<string>; original: Array<string> | null };
            fictionNonfiction: {
              display: string;
              code: FictionNonfictionCodeEnum;
            } | null;
            materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
            creators: Array<
              | { __typename: "Corporation"; display: string }
              | { __typename: "Person"; display: string }
            >;
            identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
            contributors: Array<
              | {
                  display: string;
                  roles: Array<{ function: { singular: string } }>;
                }
              | {
                  display: string;
                  roles: Array<{ function: { singular: string } }>;
                }
            >;
            contents: Array<{
              heading: string;
              type: ContentsEntityEnum;
              raw: string | null;
              entries: Array<{
                contributors: Array<string> | null;
                playingTime: string | null;
                title: { display: string };
                creators: {
                  persons: Array<{
                    display: string;
                    firstName: string | null;
                    lastName: string | null;
                    attributeToName: string | null;
                  }> | null;
                  corporations: Array<{
                    display: string;
                    main: string | null;
                  }> | null;
                } | null;
                sublevel: Array<{
                  contributors: Array<string> | null;
                  playingTime: string | null;
                  title: { display: string };
                  sublevel: Array<{
                    contributors: Array<string> | null;
                    playingTime: string | null;
                    title: { display: string };
                  }> | null;
                }> | null;
              }> | null;
            }> | null;
            edition: {
              summary: string;
              publicationYear: { display: string } | null;
            } | null;
            dateFirstEdition: { display: string; year: number | null } | null;
            audience: {
              generalAudience: Array<string>;
              ages: Array<{ display: string }>;
              childrenOrAdults: Array<{
                display: string;
                code: ChildOrAdultCodeEnum;
              }>;
            } | null;
            notes: Array<{ display: Array<string> }>;
            languages: {
              notes: Array<string> | null;
              main: Array<{ display: string; iso639Set1: string }> | null;
            } | null;
            physicalDescription: {
              summaryFull: string | null;
              numberOfPages: number | null;
            } | null;
            hostPublication: { summary: string } | null;
            accessTypes: Array<{ code: AccessTypeCodeEnum }>;
            access: Array<
              | {
                  __typename: "AccessUrl";
                  origin: string;
                  url: string;
                  loginRequired: boolean;
                  status: LinkStatusEnum;
                }
              | { __typename: "DigitalArticleService"; issn: string }
              | {
                  __typename: "Ereol";
                  origin: string;
                  url: string;
                  canAlwaysBeLoaned: boolean;
                }
              | { __typename: "InfomediaService" }
              | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
              | { __typename: "Publizon" }
              | { __typename: "RetrieverService"; id: string }
            >;
            shelfmark: { postfix: string | null; shelfmark: string } | null;
            workYear: { year: number | null } | null;
            catalogueCodes: {
              nationalBibliography: Array<string>;
              otherCatalogues: Array<string>;
            };
          };
          bestRepresentation: {
            pid: string;
            genreAndForm: Array<string>;
            source: Array<string>;
            publisher: Array<string>;
            subjects: {
              all: Array<
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
              >;
            };
            titles: { main: Array<string>; original: Array<string> | null };
            fictionNonfiction: {
              display: string;
              code: FictionNonfictionCodeEnum;
            } | null;
            materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
            creators: Array<
              | { __typename: "Corporation"; display: string }
              | { __typename: "Person"; display: string }
            >;
            identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
            contributors: Array<
              | {
                  display: string;
                  roles: Array<{ function: { singular: string } }>;
                }
              | {
                  display: string;
                  roles: Array<{ function: { singular: string } }>;
                }
            >;
            contents: Array<{
              heading: string;
              type: ContentsEntityEnum;
              raw: string | null;
              entries: Array<{
                contributors: Array<string> | null;
                playingTime: string | null;
                title: { display: string };
                creators: {
                  persons: Array<{
                    display: string;
                    firstName: string | null;
                    lastName: string | null;
                    attributeToName: string | null;
                  }> | null;
                  corporations: Array<{
                    display: string;
                    main: string | null;
                  }> | null;
                } | null;
                sublevel: Array<{
                  contributors: Array<string> | null;
                  playingTime: string | null;
                  title: { display: string };
                  sublevel: Array<{
                    contributors: Array<string> | null;
                    playingTime: string | null;
                    title: { display: string };
                  }> | null;
                }> | null;
              }> | null;
            }> | null;
            edition: {
              summary: string;
              publicationYear: { display: string } | null;
            } | null;
            dateFirstEdition: { display: string; year: number | null } | null;
            audience: {
              generalAudience: Array<string>;
              ages: Array<{ display: string }>;
              childrenOrAdults: Array<{
                display: string;
                code: ChildOrAdultCodeEnum;
              }>;
            } | null;
            notes: Array<{ display: Array<string> }>;
            languages: {
              notes: Array<string> | null;
              main: Array<{ display: string; iso639Set1: string }> | null;
            } | null;
            physicalDescription: {
              summaryFull: string | null;
              numberOfPages: number | null;
            } | null;
            hostPublication: { summary: string } | null;
            accessTypes: Array<{ code: AccessTypeCodeEnum }>;
            access: Array<
              | {
                  __typename: "AccessUrl";
                  origin: string;
                  url: string;
                  loginRequired: boolean;
                  status: LinkStatusEnum;
                }
              | { __typename: "DigitalArticleService"; issn: string }
              | {
                  __typename: "Ereol";
                  origin: string;
                  url: string;
                  canAlwaysBeLoaned: boolean;
                }
              | { __typename: "InfomediaService" }
              | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
              | { __typename: "Publizon" }
              | { __typename: "RetrieverService"; id: string }
            >;
            shelfmark: { postfix: string | null; shelfmark: string } | null;
            workYear: { year: number | null } | null;
            catalogueCodes: {
              nationalBibliography: Array<string>;
              otherCatalogues: Array<string>;
            };
          };
        };
      };
    }>;
  };
};

export type SearchFacetQueryVariables = Exact<{
  q: SearchQueryInput;
  facets: Array<FacetFieldEnum> | FacetFieldEnum;
  facetLimit: number;
  filters?: SearchFiltersInput | null | undefined;
  includeOnlineMaterials?: boolean;
}>;

export type SearchFacetQuery = {
  search: {
    facets: Array<{
      name: string;
      type: FacetFieldEnum;
      values: Array<{
        key: string;
        term: string;
        score: number | null;
        traceId: string;
      }>;
    }>;
  };
};

export type FacetResultFieldsFragment = {
  name: string;
  type: FacetFieldEnum;
  values: Array<{
    key: string;
    term: string;
    score: number | null;
    traceId: string;
  }>;
};

export type FacetValueFieldsFragment = {
  key: string;
  term: string;
  score: number | null;
  traceId: string;
};

export type SearchWithPaginationQueryVariables = Exact<{
  q: SearchQueryInput;
  offset: number;
  limit: unknown;
  filters?: SearchFiltersInput | null | undefined;
  includeOnlineMaterials?: boolean;
}>;

export type SearchWithPaginationQuery = {
  search: {
    hitcount: number;
    works: Array<{
      workId: string;
      abstract: Array<string> | null;
      genreAndForm: Array<string>;
      titles: {
        full: Array<string>;
        original: Array<string> | null;
        titlePlusLanguage: string | null;
      };
      creators: Array<
        | { __typename: "Corporation"; display: string }
        | { __typename: "Person"; display: string }
      >;
      series: Array<{
        title: string;
        seriesId: string | null;
        isPopular: boolean | null;
        numberInSeries: string | null;
        readThisFirst: boolean | null;
        readThisWhenever: boolean | null;
      }>;
      materialTypes: Array<{
        materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum };
        materialTypeSpecific: { display: string };
      }>;
      workYear: { year: number | null } | null;
      manifestations: {
        all: Array<{
          pid: string;
          genreAndForm: Array<string>;
          source: Array<string>;
          publisher: Array<string>;
          subjects: {
            all: Array<
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
            >;
          };
          titles: { main: Array<string>; original: Array<string> | null };
          fictionNonfiction: {
            display: string;
            code: FictionNonfictionCodeEnum;
          } | null;
          materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
          creators: Array<
            | { __typename: "Corporation"; display: string }
            | { __typename: "Person"; display: string }
          >;
          identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
          contributors: Array<
            | {
                display: string;
                roles: Array<{ function: { singular: string } }>;
              }
            | {
                display: string;
                roles: Array<{ function: { singular: string } }>;
              }
          >;
          contents: Array<{
            heading: string;
            type: ContentsEntityEnum;
            raw: string | null;
            entries: Array<{
              contributors: Array<string> | null;
              playingTime: string | null;
              title: { display: string };
              creators: {
                persons: Array<{
                  display: string;
                  firstName: string | null;
                  lastName: string | null;
                  attributeToName: string | null;
                }> | null;
                corporations: Array<{
                  display: string;
                  main: string | null;
                }> | null;
              } | null;
              sublevel: Array<{
                contributors: Array<string> | null;
                playingTime: string | null;
                title: { display: string };
                sublevel: Array<{
                  contributors: Array<string> | null;
                  playingTime: string | null;
                  title: { display: string };
                }> | null;
              }> | null;
            }> | null;
          }> | null;
          edition: {
            summary: string;
            publicationYear: { display: string } | null;
          } | null;
          dateFirstEdition: { display: string; year: number | null } | null;
          audience: {
            generalAudience: Array<string>;
            ages: Array<{ display: string }>;
            childrenOrAdults: Array<{
              display: string;
              code: ChildOrAdultCodeEnum;
            }>;
          } | null;
          notes: Array<{ display: Array<string> }>;
          languages: {
            notes: Array<string> | null;
            main: Array<{ display: string; iso639Set1: string }> | null;
          } | null;
          physicalDescription: {
            summaryFull: string | null;
            numberOfPages: number | null;
          } | null;
          hostPublication: { summary: string } | null;
          accessTypes: Array<{ code: AccessTypeCodeEnum }>;
          access: Array<
            | {
                __typename: "AccessUrl";
                origin: string;
                url: string;
                loginRequired: boolean;
                status: LinkStatusEnum;
              }
            | { __typename: "DigitalArticleService"; issn: string }
            | {
                __typename: "Ereol";
                origin: string;
                url: string;
                canAlwaysBeLoaned: boolean;
              }
            | { __typename: "InfomediaService" }
            | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
            | { __typename: "Publizon" }
            | { __typename: "RetrieverService"; id: string }
          >;
          shelfmark: { postfix: string | null; shelfmark: string } | null;
          workYear: { year: number | null } | null;
          catalogueCodes: {
            nationalBibliography: Array<string>;
            otherCatalogues: Array<string>;
          };
        }>;
        latest: {
          pid: string;
          genreAndForm: Array<string>;
          source: Array<string>;
          publisher: Array<string>;
          subjects: {
            all: Array<
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
            >;
          };
          titles: { main: Array<string>; original: Array<string> | null };
          fictionNonfiction: {
            display: string;
            code: FictionNonfictionCodeEnum;
          } | null;
          materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
          creators: Array<
            | { __typename: "Corporation"; display: string }
            | { __typename: "Person"; display: string }
          >;
          identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
          contributors: Array<
            | {
                display: string;
                roles: Array<{ function: { singular: string } }>;
              }
            | {
                display: string;
                roles: Array<{ function: { singular: string } }>;
              }
          >;
          contents: Array<{
            heading: string;
            type: ContentsEntityEnum;
            raw: string | null;
            entries: Array<{
              contributors: Array<string> | null;
              playingTime: string | null;
              title: { display: string };
              creators: {
                persons: Array<{
                  display: string;
                  firstName: string | null;
                  lastName: string | null;
                  attributeToName: string | null;
                }> | null;
                corporations: Array<{
                  display: string;
                  main: string | null;
                }> | null;
              } | null;
              sublevel: Array<{
                contributors: Array<string> | null;
                playingTime: string | null;
                title: { display: string };
                sublevel: Array<{
                  contributors: Array<string> | null;
                  playingTime: string | null;
                  title: { display: string };
                }> | null;
              }> | null;
            }> | null;
          }> | null;
          edition: {
            summary: string;
            publicationYear: { display: string } | null;
          } | null;
          dateFirstEdition: { display: string; year: number | null } | null;
          audience: {
            generalAudience: Array<string>;
            ages: Array<{ display: string }>;
            childrenOrAdults: Array<{
              display: string;
              code: ChildOrAdultCodeEnum;
            }>;
          } | null;
          notes: Array<{ display: Array<string> }>;
          languages: {
            notes: Array<string> | null;
            main: Array<{ display: string; iso639Set1: string }> | null;
          } | null;
          physicalDescription: {
            summaryFull: string | null;
            numberOfPages: number | null;
          } | null;
          hostPublication: { summary: string } | null;
          accessTypes: Array<{ code: AccessTypeCodeEnum }>;
          access: Array<
            | {
                __typename: "AccessUrl";
                origin: string;
                url: string;
                loginRequired: boolean;
                status: LinkStatusEnum;
              }
            | { __typename: "DigitalArticleService"; issn: string }
            | {
                __typename: "Ereol";
                origin: string;
                url: string;
                canAlwaysBeLoaned: boolean;
              }
            | { __typename: "InfomediaService" }
            | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
            | { __typename: "Publizon" }
            | { __typename: "RetrieverService"; id: string }
          >;
          shelfmark: { postfix: string | null; shelfmark: string } | null;
          workYear: { year: number | null } | null;
          catalogueCodes: {
            nationalBibliography: Array<string>;
            otherCatalogues: Array<string>;
          };
        };
        bestRepresentation: {
          pid: string;
          genreAndForm: Array<string>;
          source: Array<string>;
          publisher: Array<string>;
          subjects: {
            all: Array<
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
            >;
          };
          titles: { main: Array<string>; original: Array<string> | null };
          fictionNonfiction: {
            display: string;
            code: FictionNonfictionCodeEnum;
          } | null;
          materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
          creators: Array<
            | { __typename: "Corporation"; display: string }
            | { __typename: "Person"; display: string }
          >;
          identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
          contributors: Array<
            | {
                display: string;
                roles: Array<{ function: { singular: string } }>;
              }
            | {
                display: string;
                roles: Array<{ function: { singular: string } }>;
              }
          >;
          contents: Array<{
            heading: string;
            type: ContentsEntityEnum;
            raw: string | null;
            entries: Array<{
              contributors: Array<string> | null;
              playingTime: string | null;
              title: { display: string };
              creators: {
                persons: Array<{
                  display: string;
                  firstName: string | null;
                  lastName: string | null;
                  attributeToName: string | null;
                }> | null;
                corporations: Array<{
                  display: string;
                  main: string | null;
                }> | null;
              } | null;
              sublevel: Array<{
                contributors: Array<string> | null;
                playingTime: string | null;
                title: { display: string };
                sublevel: Array<{
                  contributors: Array<string> | null;
                  playingTime: string | null;
                  title: { display: string };
                }> | null;
              }> | null;
            }> | null;
          }> | null;
          edition: {
            summary: string;
            publicationYear: { display: string } | null;
          } | null;
          dateFirstEdition: { display: string; year: number | null } | null;
          audience: {
            generalAudience: Array<string>;
            ages: Array<{ display: string }>;
            childrenOrAdults: Array<{
              display: string;
              code: ChildOrAdultCodeEnum;
            }>;
          } | null;
          notes: Array<{ display: Array<string> }>;
          languages: {
            notes: Array<string> | null;
            main: Array<{ display: string; iso639Set1: string }> | null;
          } | null;
          physicalDescription: {
            summaryFull: string | null;
            numberOfPages: number | null;
          } | null;
          hostPublication: { summary: string } | null;
          accessTypes: Array<{ code: AccessTypeCodeEnum }>;
          access: Array<
            | {
                __typename: "AccessUrl";
                origin: string;
                url: string;
                loginRequired: boolean;
                status: LinkStatusEnum;
              }
            | { __typename: "DigitalArticleService"; issn: string }
            | {
                __typename: "Ereol";
                origin: string;
                url: string;
                canAlwaysBeLoaned: boolean;
              }
            | { __typename: "InfomediaService" }
            | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
            | { __typename: "Publizon" }
            | { __typename: "RetrieverService"; id: string }
          >;
          shelfmark: { postfix: string | null; shelfmark: string } | null;
          workYear: { year: number | null } | null;
          catalogueCodes: {
            nationalBibliography: Array<string>;
            otherCatalogues: Array<string>;
          };
        };
      };
    }>;
  };
};

export type ComplexSearchWithPaginationWorkAccessQueryVariables = Exact<{
  cql: string;
  offset: number;
  limit: unknown;
  filters: ComplexSearchFiltersInput;
}>;

export type ComplexSearchWithPaginationWorkAccessQuery = {
  complexSearch: {
    hitcount: number;
    works: Array<{
      workId: string;
      manifestations: {
        all: Array<{
          pid: string;
          identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
          access: Array<
            | {
                __typename: "AccessUrl";
                origin: string;
                url: string;
                loginRequired: boolean;
              }
            | { __typename: "DigitalArticleService"; issn: string }
            | {
                __typename: "Ereol";
                origin: string;
                url: string;
                canAlwaysBeLoaned: boolean;
              }
            | { __typename: "InfomediaService" }
            | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
            | { __typename: "Publizon" }
            | { __typename: "RetrieverService"; id: string }
          >;
        }>;
      };
    }>;
  };
};

export type ComplexSearchWithPaginationQueryVariables = Exact<{
  cql: string;
  offset: number;
  limit: unknown;
  filters: ComplexSearchFiltersInput;
  sort?: Array<SortInput> | SortInput | null | undefined;
}>;

export type ComplexSearchWithPaginationQuery = {
  complexSearch: {
    hitcount: number;
    works: Array<{
      workId: string;
      abstract: Array<string> | null;
      genreAndForm: Array<string>;
      titles: {
        full: Array<string>;
        original: Array<string> | null;
        titlePlusLanguage: string | null;
      };
      creators: Array<
        | { __typename: "Corporation"; display: string }
        | { __typename: "Person"; display: string }
      >;
      series: Array<{
        title: string;
        seriesId: string | null;
        isPopular: boolean | null;
        numberInSeries: string | null;
        readThisFirst: boolean | null;
        readThisWhenever: boolean | null;
      }>;
      materialTypes: Array<{
        materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum };
        materialTypeSpecific: { display: string };
      }>;
      workYear: { year: number | null } | null;
      manifestations: {
        all: Array<{
          pid: string;
          genreAndForm: Array<string>;
          source: Array<string>;
          publisher: Array<string>;
          subjects: {
            all: Array<
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
            >;
          };
          titles: { main: Array<string>; original: Array<string> | null };
          fictionNonfiction: {
            display: string;
            code: FictionNonfictionCodeEnum;
          } | null;
          materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
          creators: Array<
            | { __typename: "Corporation"; display: string }
            | { __typename: "Person"; display: string }
          >;
          identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
          contributors: Array<
            | {
                display: string;
                roles: Array<{ function: { singular: string } }>;
              }
            | {
                display: string;
                roles: Array<{ function: { singular: string } }>;
              }
          >;
          contents: Array<{
            heading: string;
            type: ContentsEntityEnum;
            raw: string | null;
            entries: Array<{
              contributors: Array<string> | null;
              playingTime: string | null;
              title: { display: string };
              creators: {
                persons: Array<{
                  display: string;
                  firstName: string | null;
                  lastName: string | null;
                  attributeToName: string | null;
                }> | null;
                corporations: Array<{
                  display: string;
                  main: string | null;
                }> | null;
              } | null;
              sublevel: Array<{
                contributors: Array<string> | null;
                playingTime: string | null;
                title: { display: string };
                sublevel: Array<{
                  contributors: Array<string> | null;
                  playingTime: string | null;
                  title: { display: string };
                }> | null;
              }> | null;
            }> | null;
          }> | null;
          edition: {
            summary: string;
            publicationYear: { display: string } | null;
          } | null;
          dateFirstEdition: { display: string; year: number | null } | null;
          audience: {
            generalAudience: Array<string>;
            ages: Array<{ display: string }>;
            childrenOrAdults: Array<{
              display: string;
              code: ChildOrAdultCodeEnum;
            }>;
          } | null;
          notes: Array<{ display: Array<string> }>;
          languages: {
            notes: Array<string> | null;
            main: Array<{ display: string; iso639Set1: string }> | null;
          } | null;
          physicalDescription: {
            summaryFull: string | null;
            numberOfPages: number | null;
          } | null;
          hostPublication: { summary: string } | null;
          accessTypes: Array<{ code: AccessTypeCodeEnum }>;
          access: Array<
            | {
                __typename: "AccessUrl";
                origin: string;
                url: string;
                loginRequired: boolean;
                status: LinkStatusEnum;
              }
            | { __typename: "DigitalArticleService"; issn: string }
            | {
                __typename: "Ereol";
                origin: string;
                url: string;
                canAlwaysBeLoaned: boolean;
              }
            | { __typename: "InfomediaService" }
            | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
            | { __typename: "Publizon" }
            | { __typename: "RetrieverService"; id: string }
          >;
          shelfmark: { postfix: string | null; shelfmark: string } | null;
          workYear: { year: number | null } | null;
          catalogueCodes: {
            nationalBibliography: Array<string>;
            otherCatalogues: Array<string>;
          };
        }>;
        latest: {
          pid: string;
          genreAndForm: Array<string>;
          source: Array<string>;
          publisher: Array<string>;
          subjects: {
            all: Array<
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
            >;
          };
          titles: { main: Array<string>; original: Array<string> | null };
          fictionNonfiction: {
            display: string;
            code: FictionNonfictionCodeEnum;
          } | null;
          materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
          creators: Array<
            | { __typename: "Corporation"; display: string }
            | { __typename: "Person"; display: string }
          >;
          identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
          contributors: Array<
            | {
                display: string;
                roles: Array<{ function: { singular: string } }>;
              }
            | {
                display: string;
                roles: Array<{ function: { singular: string } }>;
              }
          >;
          contents: Array<{
            heading: string;
            type: ContentsEntityEnum;
            raw: string | null;
            entries: Array<{
              contributors: Array<string> | null;
              playingTime: string | null;
              title: { display: string };
              creators: {
                persons: Array<{
                  display: string;
                  firstName: string | null;
                  lastName: string | null;
                  attributeToName: string | null;
                }> | null;
                corporations: Array<{
                  display: string;
                  main: string | null;
                }> | null;
              } | null;
              sublevel: Array<{
                contributors: Array<string> | null;
                playingTime: string | null;
                title: { display: string };
                sublevel: Array<{
                  contributors: Array<string> | null;
                  playingTime: string | null;
                  title: { display: string };
                }> | null;
              }> | null;
            }> | null;
          }> | null;
          edition: {
            summary: string;
            publicationYear: { display: string } | null;
          } | null;
          dateFirstEdition: { display: string; year: number | null } | null;
          audience: {
            generalAudience: Array<string>;
            ages: Array<{ display: string }>;
            childrenOrAdults: Array<{
              display: string;
              code: ChildOrAdultCodeEnum;
            }>;
          } | null;
          notes: Array<{ display: Array<string> }>;
          languages: {
            notes: Array<string> | null;
            main: Array<{ display: string; iso639Set1: string }> | null;
          } | null;
          physicalDescription: {
            summaryFull: string | null;
            numberOfPages: number | null;
          } | null;
          hostPublication: { summary: string } | null;
          accessTypes: Array<{ code: AccessTypeCodeEnum }>;
          access: Array<
            | {
                __typename: "AccessUrl";
                origin: string;
                url: string;
                loginRequired: boolean;
                status: LinkStatusEnum;
              }
            | { __typename: "DigitalArticleService"; issn: string }
            | {
                __typename: "Ereol";
                origin: string;
                url: string;
                canAlwaysBeLoaned: boolean;
              }
            | { __typename: "InfomediaService" }
            | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
            | { __typename: "Publizon" }
            | { __typename: "RetrieverService"; id: string }
          >;
          shelfmark: { postfix: string | null; shelfmark: string } | null;
          workYear: { year: number | null } | null;
          catalogueCodes: {
            nationalBibliography: Array<string>;
            otherCatalogues: Array<string>;
          };
        };
        bestRepresentation: {
          pid: string;
          genreAndForm: Array<string>;
          source: Array<string>;
          publisher: Array<string>;
          subjects: {
            all: Array<
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
              | { display: string }
            >;
          };
          titles: { main: Array<string>; original: Array<string> | null };
          fictionNonfiction: {
            display: string;
            code: FictionNonfictionCodeEnum;
          } | null;
          materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
          creators: Array<
            | { __typename: "Corporation"; display: string }
            | { __typename: "Person"; display: string }
          >;
          identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
          contributors: Array<
            | {
                display: string;
                roles: Array<{ function: { singular: string } }>;
              }
            | {
                display: string;
                roles: Array<{ function: { singular: string } }>;
              }
          >;
          contents: Array<{
            heading: string;
            type: ContentsEntityEnum;
            raw: string | null;
            entries: Array<{
              contributors: Array<string> | null;
              playingTime: string | null;
              title: { display: string };
              creators: {
                persons: Array<{
                  display: string;
                  firstName: string | null;
                  lastName: string | null;
                  attributeToName: string | null;
                }> | null;
                corporations: Array<{
                  display: string;
                  main: string | null;
                }> | null;
              } | null;
              sublevel: Array<{
                contributors: Array<string> | null;
                playingTime: string | null;
                title: { display: string };
                sublevel: Array<{
                  contributors: Array<string> | null;
                  playingTime: string | null;
                  title: { display: string };
                }> | null;
              }> | null;
            }> | null;
          }> | null;
          edition: {
            summary: string;
            publicationYear: { display: string } | null;
          } | null;
          dateFirstEdition: { display: string; year: number | null } | null;
          audience: {
            generalAudience: Array<string>;
            ages: Array<{ display: string }>;
            childrenOrAdults: Array<{
              display: string;
              code: ChildOrAdultCodeEnum;
            }>;
          } | null;
          notes: Array<{ display: Array<string> }>;
          languages: {
            notes: Array<string> | null;
            main: Array<{ display: string; iso639Set1: string }> | null;
          } | null;
          physicalDescription: {
            summaryFull: string | null;
            numberOfPages: number | null;
          } | null;
          hostPublication: { summary: string } | null;
          accessTypes: Array<{ code: AccessTypeCodeEnum }>;
          access: Array<
            | {
                __typename: "AccessUrl";
                origin: string;
                url: string;
                loginRequired: boolean;
                status: LinkStatusEnum;
              }
            | { __typename: "DigitalArticleService"; issn: string }
            | {
                __typename: "Ereol";
                origin: string;
                url: string;
                canAlwaysBeLoaned: boolean;
              }
            | { __typename: "InfomediaService" }
            | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
            | { __typename: "Publizon" }
            | { __typename: "RetrieverService"; id: string }
          >;
          shelfmark: { postfix: string | null; shelfmark: string } | null;
          workYear: { year: number | null } | null;
          catalogueCodes: {
            nationalBibliography: Array<string>;
            otherCatalogues: Array<string>;
          };
        };
      };
    }>;
  };
};

export type GetRelatedWorksQueryVariables = Exact<{
  cql: string;
  offset: number;
  limit: unknown;
  filters: ComplexSearchFiltersInput;
  sort?: Array<SortInput> | SortInput | null | undefined;
}>;

export type GetRelatedWorksQuery = {
  complexSearch: {
    works: Array<{
      workId: string;
      workTypes: Array<WorkTypeEnum>;
      titles: { full: Array<string> };
      series: Array<{
        seriesId: string | null;
        title: string;
        numberInSeries: string | null;
        readThisFirst: boolean | null;
      }>;
      manifestations: {
        bestRepresentation: { cover: { large: { url: string | null } | null } };
      };
    }>;
  };
};

export type GetSeriesQueryVariables = Exact<{
  seriesId: string;
  limit: number;
  offset: number;
}>;

export type GetSeriesQuery = {
  series: {
    title: string;
    description: string | null;
    mainLanguages: Array<string>;
    hitcount: number;
    members: Array<{
      numberInSeries: string | null;
      readThisFirst: boolean | null;
      work: {
        workId: string;
        abstract: Array<string> | null;
        genreAndForm: Array<string>;
        manifestations: {
          bestRepresentation: {
            pid: string;
            genreAndForm: Array<string>;
            source: Array<string>;
            publisher: Array<string>;
            cover: { origin: string | null };
            subjects: {
              all: Array<
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
              >;
            };
            titles: { main: Array<string>; original: Array<string> | null };
            fictionNonfiction: {
              display: string;
              code: FictionNonfictionCodeEnum;
            } | null;
            materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
            creators: Array<
              | { __typename: "Corporation"; display: string }
              | { __typename: "Person"; display: string }
            >;
            identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
            contributors: Array<
              | {
                  display: string;
                  roles: Array<{ function: { singular: string } }>;
                }
              | {
                  display: string;
                  roles: Array<{ function: { singular: string } }>;
                }
            >;
            contents: Array<{
              heading: string;
              type: ContentsEntityEnum;
              raw: string | null;
              entries: Array<{
                contributors: Array<string> | null;
                playingTime: string | null;
                title: { display: string };
                creators: {
                  persons: Array<{
                    display: string;
                    firstName: string | null;
                    lastName: string | null;
                    attributeToName: string | null;
                  }> | null;
                  corporations: Array<{
                    display: string;
                    main: string | null;
                  }> | null;
                } | null;
                sublevel: Array<{
                  contributors: Array<string> | null;
                  playingTime: string | null;
                  title: { display: string };
                  sublevel: Array<{
                    contributors: Array<string> | null;
                    playingTime: string | null;
                    title: { display: string };
                  }> | null;
                }> | null;
              }> | null;
            }> | null;
            edition: {
              summary: string;
              publicationYear: { display: string } | null;
            } | null;
            dateFirstEdition: { display: string; year: number | null } | null;
            audience: {
              generalAudience: Array<string>;
              ages: Array<{ display: string }>;
              childrenOrAdults: Array<{
                display: string;
                code: ChildOrAdultCodeEnum;
              }>;
            } | null;
            notes: Array<{ display: Array<string> }>;
            languages: {
              notes: Array<string> | null;
              main: Array<{ display: string; iso639Set1: string }> | null;
            } | null;
            physicalDescription: {
              summaryFull: string | null;
              numberOfPages: number | null;
            } | null;
            hostPublication: { summary: string } | null;
            accessTypes: Array<{ code: AccessTypeCodeEnum }>;
            access: Array<
              | {
                  __typename: "AccessUrl";
                  origin: string;
                  url: string;
                  loginRequired: boolean;
                  status: LinkStatusEnum;
                }
              | { __typename: "DigitalArticleService"; issn: string }
              | {
                  __typename: "Ereol";
                  origin: string;
                  url: string;
                  canAlwaysBeLoaned: boolean;
                }
              | { __typename: "InfomediaService" }
              | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
              | { __typename: "Publizon" }
              | { __typename: "RetrieverService"; id: string }
            >;
            shelfmark: { postfix: string | null; shelfmark: string } | null;
            workYear: { year: number | null } | null;
            catalogueCodes: {
              nationalBibliography: Array<string>;
              otherCatalogues: Array<string>;
            };
          };
          all: Array<{
            pid: string;
            genreAndForm: Array<string>;
            source: Array<string>;
            publisher: Array<string>;
            subjects: {
              all: Array<
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
              >;
            };
            titles: { main: Array<string>; original: Array<string> | null };
            fictionNonfiction: {
              display: string;
              code: FictionNonfictionCodeEnum;
            } | null;
            materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
            creators: Array<
              | { __typename: "Corporation"; display: string }
              | { __typename: "Person"; display: string }
            >;
            identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
            contributors: Array<
              | {
                  display: string;
                  roles: Array<{ function: { singular: string } }>;
                }
              | {
                  display: string;
                  roles: Array<{ function: { singular: string } }>;
                }
            >;
            contents: Array<{
              heading: string;
              type: ContentsEntityEnum;
              raw: string | null;
              entries: Array<{
                contributors: Array<string> | null;
                playingTime: string | null;
                title: { display: string };
                creators: {
                  persons: Array<{
                    display: string;
                    firstName: string | null;
                    lastName: string | null;
                    attributeToName: string | null;
                  }> | null;
                  corporations: Array<{
                    display: string;
                    main: string | null;
                  }> | null;
                } | null;
                sublevel: Array<{
                  contributors: Array<string> | null;
                  playingTime: string | null;
                  title: { display: string };
                  sublevel: Array<{
                    contributors: Array<string> | null;
                    playingTime: string | null;
                    title: { display: string };
                  }> | null;
                }> | null;
              }> | null;
            }> | null;
            edition: {
              summary: string;
              publicationYear: { display: string } | null;
            } | null;
            dateFirstEdition: { display: string; year: number | null } | null;
            audience: {
              generalAudience: Array<string>;
              ages: Array<{ display: string }>;
              childrenOrAdults: Array<{
                display: string;
                code: ChildOrAdultCodeEnum;
              }>;
            } | null;
            notes: Array<{ display: Array<string> }>;
            languages: {
              notes: Array<string> | null;
              main: Array<{ display: string; iso639Set1: string }> | null;
            } | null;
            physicalDescription: {
              summaryFull: string | null;
              numberOfPages: number | null;
            } | null;
            hostPublication: { summary: string } | null;
            accessTypes: Array<{ code: AccessTypeCodeEnum }>;
            access: Array<
              | {
                  __typename: "AccessUrl";
                  origin: string;
                  url: string;
                  loginRequired: boolean;
                  status: LinkStatusEnum;
                }
              | { __typename: "DigitalArticleService"; issn: string }
              | {
                  __typename: "Ereol";
                  origin: string;
                  url: string;
                  canAlwaysBeLoaned: boolean;
                }
              | { __typename: "InfomediaService" }
              | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
              | { __typename: "Publizon" }
              | { __typename: "RetrieverService"; id: string }
            >;
            shelfmark: { postfix: string | null; shelfmark: string } | null;
            workYear: { year: number | null } | null;
            catalogueCodes: {
              nationalBibliography: Array<string>;
              otherCatalogues: Array<string>;
            };
          }>;
          latest: {
            pid: string;
            genreAndForm: Array<string>;
            source: Array<string>;
            publisher: Array<string>;
            subjects: {
              all: Array<
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
                | { display: string }
              >;
            };
            titles: { main: Array<string>; original: Array<string> | null };
            fictionNonfiction: {
              display: string;
              code: FictionNonfictionCodeEnum;
            } | null;
            materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
            creators: Array<
              | { __typename: "Corporation"; display: string }
              | { __typename: "Person"; display: string }
            >;
            identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
            contributors: Array<
              | {
                  display: string;
                  roles: Array<{ function: { singular: string } }>;
                }
              | {
                  display: string;
                  roles: Array<{ function: { singular: string } }>;
                }
            >;
            contents: Array<{
              heading: string;
              type: ContentsEntityEnum;
              raw: string | null;
              entries: Array<{
                contributors: Array<string> | null;
                playingTime: string | null;
                title: { display: string };
                creators: {
                  persons: Array<{
                    display: string;
                    firstName: string | null;
                    lastName: string | null;
                    attributeToName: string | null;
                  }> | null;
                  corporations: Array<{
                    display: string;
                    main: string | null;
                  }> | null;
                } | null;
                sublevel: Array<{
                  contributors: Array<string> | null;
                  playingTime: string | null;
                  title: { display: string };
                  sublevel: Array<{
                    contributors: Array<string> | null;
                    playingTime: string | null;
                    title: { display: string };
                  }> | null;
                }> | null;
              }> | null;
            }> | null;
            edition: {
              summary: string;
              publicationYear: { display: string } | null;
            } | null;
            dateFirstEdition: { display: string; year: number | null } | null;
            audience: {
              generalAudience: Array<string>;
              ages: Array<{ display: string }>;
              childrenOrAdults: Array<{
                display: string;
                code: ChildOrAdultCodeEnum;
              }>;
            } | null;
            notes: Array<{ display: Array<string> }>;
            languages: {
              notes: Array<string> | null;
              main: Array<{ display: string; iso639Set1: string }> | null;
            } | null;
            physicalDescription: {
              summaryFull: string | null;
              numberOfPages: number | null;
            } | null;
            hostPublication: { summary: string } | null;
            accessTypes: Array<{ code: AccessTypeCodeEnum }>;
            access: Array<
              | {
                  __typename: "AccessUrl";
                  origin: string;
                  url: string;
                  loginRequired: boolean;
                  status: LinkStatusEnum;
                }
              | { __typename: "DigitalArticleService"; issn: string }
              | {
                  __typename: "Ereol";
                  origin: string;
                  url: string;
                  canAlwaysBeLoaned: boolean;
                }
              | { __typename: "InfomediaService" }
              | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
              | { __typename: "Publizon" }
              | { __typename: "RetrieverService"; id: string }
            >;
            shelfmark: { postfix: string | null; shelfmark: string } | null;
            workYear: { year: number | null } | null;
            catalogueCodes: {
              nationalBibliography: Array<string>;
              otherCatalogues: Array<string>;
            };
          };
        };
        titles: {
          full: Array<string>;
          original: Array<string> | null;
          titlePlusLanguage: string | null;
        };
        creators: Array<
          | { __typename: "Corporation"; display: string }
          | { __typename: "Person"; display: string }
        >;
        series: Array<{
          title: string;
          seriesId: string | null;
          isPopular: boolean | null;
          numberInSeries: string | null;
          readThisFirst: boolean | null;
          readThisWhenever: boolean | null;
        }>;
        materialTypes: Array<{
          materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum };
          materialTypeSpecific: { display: string };
        }>;
        workYear: { year: number | null } | null;
      };
    }>;
  } | null;
};

export type SuggestionsFromQueryStringQueryVariables = Exact<{
  q: string;
  branchId?: string | null | undefined;
}>;

export type SuggestionsFromQueryStringQuery = {
  localSuggest: {
    result: Array<{
      type: SuggestionTypeEnum;
      term: string;
      work: {
        workId: string;
        titles: { main: Array<string> };
        creators: Array<{ display: string } | { display: string }>;
        manifestations: {
          all: Array<{ pid: string }>;
          bestRepresentation: {
            pid: string;
            languages: {
              main: Array<{ display: string; iso639Set1: string }> | null;
            } | null;
          };
        };
      } | null;
    }>;
  };
};

export type GetCoversByPidsQueryVariables = Exact<{
  pids: Array<string> | string;
}>;

export type GetCoversByPidsQuery = {
  manifestations: Array<{
    pid: string;
    cover: {
      xSmall: {
        url: string | null;
        width: number | null;
        height: number | null;
      } | null;
      small: {
        url: string | null;
        width: number | null;
        height: number | null;
      } | null;
      medium: {
        url: string | null;
        width: number | null;
        height: number | null;
      } | null;
      large: {
        url: string | null;
        width: number | null;
        height: number | null;
      } | null;
    };
  } | null>;
};

export type ManifestationCoverFragment = {
  pid: string;
  cover: {
    xSmall: {
      url: string | null;
      width: number | null;
      height: number | null;
    } | null;
    small: {
      url: string | null;
      width: number | null;
      height: number | null;
    } | null;
    medium: {
      url: string | null;
      width: number | null;
      height: number | null;
    } | null;
    large: {
      url: string | null;
      width: number | null;
      height: number | null;
    } | null;
  };
};

export type CoverImagesFragment = {
  xSmall: {
    url: string | null;
    width: number | null;
    height: number | null;
  } | null;
  small: {
    url: string | null;
    width: number | null;
    height: number | null;
  } | null;
  medium: {
    url: string | null;
    width: number | null;
    height: number | null;
  } | null;
  large: {
    url: string | null;
    width: number | null;
    height: number | null;
  } | null;
};

export type GetBestRepresentationPidByIsbnQueryVariables = Exact<{
  cql: string;
  offset: number;
  limit: unknown;
  filters: ComplexSearchFiltersInput;
}>;

export type GetBestRepresentationPidByIsbnQuery = {
  complexSearch: {
    works: Array<{
      workId: string;
      manifestations: { bestRepresentation: { pid: string } };
    }>;
  };
};

export type WorkRecommendationsQueryVariables = Exact<{
  pid: string;
  limit: number;
}>;

export type WorkRecommendationsQuery = {
  recommend: {
    result: Array<{
      work: {
        workId: string;
        titles: { main: Array<string> };
        creators: Array<{ display: string } | { display: string }>;
      };
    }>;
  };
};

export type PlaceCopyMutationVariables = Exact<{
  input: CopyRequestInput;
}>;

export type PlaceCopyMutation = {
  elba: { placeCopyRequest: { status: CopyRequestStatusEnum } };
};

export type GetDigitalReservationRecommendationsQueryVariables = Exact<{
  id: string;
  pid: string;
  limit: number;
}>;

export type GetDigitalReservationRecommendationsQuery = {
  recommend: {
    result: Array<{
      work: {
        workId: string;
        manifestations: {
          all: Array<{
            materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
          }>;
        };
      };
    }>;
  };
};

export type ManifestationsSimpleFragment = {
  all: Array<{
    pid: string;
    genreAndForm: Array<string>;
    source: Array<string>;
    publisher: Array<string>;
    subjects: {
      all: Array<
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
      >;
    };
    titles: { main: Array<string>; original: Array<string> | null };
    fictionNonfiction: {
      display: string;
      code: FictionNonfictionCodeEnum;
    } | null;
    materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
    creators: Array<
      | { __typename: "Corporation"; display: string }
      | { __typename: "Person"; display: string }
    >;
    identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
    contributors: Array<
      | { display: string; roles: Array<{ function: { singular: string } }> }
      | { display: string; roles: Array<{ function: { singular: string } }> }
    >;
    contents: Array<{
      heading: string;
      type: ContentsEntityEnum;
      raw: string | null;
      entries: Array<{
        contributors: Array<string> | null;
        playingTime: string | null;
        title: { display: string };
        creators: {
          persons: Array<{
            display: string;
            firstName: string | null;
            lastName: string | null;
            attributeToName: string | null;
          }> | null;
          corporations: Array<{ display: string; main: string | null }> | null;
        } | null;
        sublevel: Array<{
          contributors: Array<string> | null;
          playingTime: string | null;
          title: { display: string };
          sublevel: Array<{
            contributors: Array<string> | null;
            playingTime: string | null;
            title: { display: string };
          }> | null;
        }> | null;
      }> | null;
    }> | null;
    edition: {
      summary: string;
      publicationYear: { display: string } | null;
    } | null;
    dateFirstEdition: { display: string; year: number | null } | null;
    audience: {
      generalAudience: Array<string>;
      ages: Array<{ display: string }>;
      childrenOrAdults: Array<{ display: string; code: ChildOrAdultCodeEnum }>;
    } | null;
    notes: Array<{ display: Array<string> }>;
    languages: {
      notes: Array<string> | null;
      main: Array<{ display: string; iso639Set1: string }> | null;
    } | null;
    physicalDescription: {
      summaryFull: string | null;
      numberOfPages: number | null;
    } | null;
    hostPublication: { summary: string } | null;
    accessTypes: Array<{ code: AccessTypeCodeEnum }>;
    access: Array<
      | {
          __typename: "AccessUrl";
          origin: string;
          url: string;
          loginRequired: boolean;
          status: LinkStatusEnum;
        }
      | { __typename: "DigitalArticleService"; issn: string }
      | {
          __typename: "Ereol";
          origin: string;
          url: string;
          canAlwaysBeLoaned: boolean;
        }
      | { __typename: "InfomediaService" }
      | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
      | { __typename: "Publizon" }
      | { __typename: "RetrieverService"; id: string }
    >;
    shelfmark: { postfix: string | null; shelfmark: string } | null;
    workYear: { year: number | null } | null;
    catalogueCodes: {
      nationalBibliography: Array<string>;
      otherCatalogues: Array<string>;
    };
  }>;
  latest: {
    pid: string;
    genreAndForm: Array<string>;
    source: Array<string>;
    publisher: Array<string>;
    subjects: {
      all: Array<
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
      >;
    };
    titles: { main: Array<string>; original: Array<string> | null };
    fictionNonfiction: {
      display: string;
      code: FictionNonfictionCodeEnum;
    } | null;
    materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
    creators: Array<
      | { __typename: "Corporation"; display: string }
      | { __typename: "Person"; display: string }
    >;
    identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
    contributors: Array<
      | { display: string; roles: Array<{ function: { singular: string } }> }
      | { display: string; roles: Array<{ function: { singular: string } }> }
    >;
    contents: Array<{
      heading: string;
      type: ContentsEntityEnum;
      raw: string | null;
      entries: Array<{
        contributors: Array<string> | null;
        playingTime: string | null;
        title: { display: string };
        creators: {
          persons: Array<{
            display: string;
            firstName: string | null;
            lastName: string | null;
            attributeToName: string | null;
          }> | null;
          corporations: Array<{ display: string; main: string | null }> | null;
        } | null;
        sublevel: Array<{
          contributors: Array<string> | null;
          playingTime: string | null;
          title: { display: string };
          sublevel: Array<{
            contributors: Array<string> | null;
            playingTime: string | null;
            title: { display: string };
          }> | null;
        }> | null;
      }> | null;
    }> | null;
    edition: {
      summary: string;
      publicationYear: { display: string } | null;
    } | null;
    dateFirstEdition: { display: string; year: number | null } | null;
    audience: {
      generalAudience: Array<string>;
      ages: Array<{ display: string }>;
      childrenOrAdults: Array<{ display: string; code: ChildOrAdultCodeEnum }>;
    } | null;
    notes: Array<{ display: Array<string> }>;
    languages: {
      notes: Array<string> | null;
      main: Array<{ display: string; iso639Set1: string }> | null;
    } | null;
    physicalDescription: {
      summaryFull: string | null;
      numberOfPages: number | null;
    } | null;
    hostPublication: { summary: string } | null;
    accessTypes: Array<{ code: AccessTypeCodeEnum }>;
    access: Array<
      | {
          __typename: "AccessUrl";
          origin: string;
          url: string;
          loginRequired: boolean;
          status: LinkStatusEnum;
        }
      | { __typename: "DigitalArticleService"; issn: string }
      | {
          __typename: "Ereol";
          origin: string;
          url: string;
          canAlwaysBeLoaned: boolean;
        }
      | { __typename: "InfomediaService" }
      | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
      | { __typename: "Publizon" }
      | { __typename: "RetrieverService"; id: string }
    >;
    shelfmark: { postfix: string | null; shelfmark: string } | null;
    workYear: { year: number | null } | null;
    catalogueCodes: {
      nationalBibliography: Array<string>;
      otherCatalogues: Array<string>;
    };
  };
  bestRepresentation: {
    pid: string;
    genreAndForm: Array<string>;
    source: Array<string>;
    publisher: Array<string>;
    subjects: {
      all: Array<
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
      >;
    };
    titles: { main: Array<string>; original: Array<string> | null };
    fictionNonfiction: {
      display: string;
      code: FictionNonfictionCodeEnum;
    } | null;
    materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
    creators: Array<
      | { __typename: "Corporation"; display: string }
      | { __typename: "Person"; display: string }
    >;
    identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
    contributors: Array<
      | { display: string; roles: Array<{ function: { singular: string } }> }
      | { display: string; roles: Array<{ function: { singular: string } }> }
    >;
    contents: Array<{
      heading: string;
      type: ContentsEntityEnum;
      raw: string | null;
      entries: Array<{
        contributors: Array<string> | null;
        playingTime: string | null;
        title: { display: string };
        creators: {
          persons: Array<{
            display: string;
            firstName: string | null;
            lastName: string | null;
            attributeToName: string | null;
          }> | null;
          corporations: Array<{ display: string; main: string | null }> | null;
        } | null;
        sublevel: Array<{
          contributors: Array<string> | null;
          playingTime: string | null;
          title: { display: string };
          sublevel: Array<{
            contributors: Array<string> | null;
            playingTime: string | null;
            title: { display: string };
          }> | null;
        }> | null;
      }> | null;
    }> | null;
    edition: {
      summary: string;
      publicationYear: { display: string } | null;
    } | null;
    dateFirstEdition: { display: string; year: number | null } | null;
    audience: {
      generalAudience: Array<string>;
      ages: Array<{ display: string }>;
      childrenOrAdults: Array<{ display: string; code: ChildOrAdultCodeEnum }>;
    } | null;
    notes: Array<{ display: Array<string> }>;
    languages: {
      notes: Array<string> | null;
      main: Array<{ display: string; iso639Set1: string }> | null;
    } | null;
    physicalDescription: {
      summaryFull: string | null;
      numberOfPages: number | null;
    } | null;
    hostPublication: { summary: string } | null;
    accessTypes: Array<{ code: AccessTypeCodeEnum }>;
    access: Array<
      | {
          __typename: "AccessUrl";
          origin: string;
          url: string;
          loginRequired: boolean;
          status: LinkStatusEnum;
        }
      | { __typename: "DigitalArticleService"; issn: string }
      | {
          __typename: "Ereol";
          origin: string;
          url: string;
          canAlwaysBeLoaned: boolean;
        }
      | { __typename: "InfomediaService" }
      | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
      | { __typename: "Publizon" }
      | { __typename: "RetrieverService"; id: string }
    >;
    shelfmark: { postfix: string | null; shelfmark: string } | null;
    workYear: { year: number | null } | null;
    catalogueCodes: {
      nationalBibliography: Array<string>;
      otherCatalogues: Array<string>;
    };
  };
};

export type ManifestationsAccessFragment = {
  all: Array<{
    pid: string;
    identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
    access: Array<
      | {
          __typename: "AccessUrl";
          origin: string;
          url: string;
          loginRequired: boolean;
        }
      | { __typename: "DigitalArticleService"; issn: string }
      | {
          __typename: "Ereol";
          origin: string;
          url: string;
          canAlwaysBeLoaned: boolean;
        }
      | { __typename: "InfomediaService" }
      | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
      | { __typename: "Publizon" }
      | { __typename: "RetrieverService"; id: string }
    >;
  }>;
};

export type ManifestationsSimpleFieldsFragment = {
  pid: string;
  genreAndForm: Array<string>;
  source: Array<string>;
  publisher: Array<string>;
  subjects: {
    all: Array<
      | { display: string }
      | { display: string }
      | { display: string }
      | { display: string }
      | { display: string }
      | { display: string }
      | { display: string }
      | { display: string }
    >;
  };
  titles: { main: Array<string>; original: Array<string> | null };
  fictionNonfiction: {
    display: string;
    code: FictionNonfictionCodeEnum;
  } | null;
  materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
  creators: Array<
    | { __typename: "Corporation"; display: string }
    | { __typename: "Person"; display: string }
  >;
  identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
  contributors: Array<
    | { display: string; roles: Array<{ function: { singular: string } }> }
    | { display: string; roles: Array<{ function: { singular: string } }> }
  >;
  contents: Array<{
    heading: string;
    type: ContentsEntityEnum;
    raw: string | null;
    entries: Array<{
      contributors: Array<string> | null;
      playingTime: string | null;
      title: { display: string };
      creators: {
        persons: Array<{
          display: string;
          firstName: string | null;
          lastName: string | null;
          attributeToName: string | null;
        }> | null;
        corporations: Array<{ display: string; main: string | null }> | null;
      } | null;
      sublevel: Array<{
        contributors: Array<string> | null;
        playingTime: string | null;
        title: { display: string };
        sublevel: Array<{
          contributors: Array<string> | null;
          playingTime: string | null;
          title: { display: string };
        }> | null;
      }> | null;
    }> | null;
  }> | null;
  edition: {
    summary: string;
    publicationYear: { display: string } | null;
  } | null;
  dateFirstEdition: { display: string; year: number | null } | null;
  audience: {
    generalAudience: Array<string>;
    ages: Array<{ display: string }>;
    childrenOrAdults: Array<{ display: string; code: ChildOrAdultCodeEnum }>;
  } | null;
  notes: Array<{ display: Array<string> }>;
  languages: {
    notes: Array<string> | null;
    main: Array<{ display: string; iso639Set1: string }> | null;
  } | null;
  physicalDescription: {
    summaryFull: string | null;
    numberOfPages: number | null;
  } | null;
  hostPublication: { summary: string } | null;
  accessTypes: Array<{ code: AccessTypeCodeEnum }>;
  access: Array<
    | {
        __typename: "AccessUrl";
        origin: string;
        url: string;
        loginRequired: boolean;
        status: LinkStatusEnum;
      }
    | { __typename: "DigitalArticleService"; issn: string }
    | {
        __typename: "Ereol";
        origin: string;
        url: string;
        canAlwaysBeLoaned: boolean;
      }
    | { __typename: "InfomediaService" }
    | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
    | { __typename: "Publizon" }
    | { __typename: "RetrieverService"; id: string }
  >;
  shelfmark: { postfix: string | null; shelfmark: string } | null;
  workYear: { year: number | null } | null;
  catalogueCodes: {
    nationalBibliography: Array<string>;
    otherCatalogues: Array<string>;
  };
};

export type ManifestationReviewFieldsFragment = {
  pid: string;
  recordCreationDate: string;
  creators: Array<{ display: string } | { display: string }>;
  access: Array<
    | { __typename: "AccessUrl"; url: string; origin: string }
    | { __typename: "DigitalArticleService"; issn: string }
    | { __typename: "Ereol" }
    | { __typename: "InfomediaService" }
    | { __typename: "InterLibraryLoan" }
    | { __typename: "Publizon" }
    | { __typename: "RetrieverService"; id: string }
  >;
  edition: { publicationYear: { display: string } | null } | null;
  hostPublication: { title: string; issue: string | null } | null;
  physicalDescription: { summaryFull: string | null } | null;
  dateFirstEdition: { display: string } | null;
  workYear: { display: string } | null;
  review: {
    rating: string | null;
    reviewByLibrarians: Array<{
      content: string | null;
      heading: string | null;
      type: ReviewElementTypeEnum | null;
      manifestations: Array<{
        pid: string;
        titles: { main: Array<string> };
      } | null> | null;
    } | null> | null;
  } | null;
};

export type SeriesSimpleFragment = {
  title: string;
  seriesId: string | null;
  isPopular: boolean | null;
  numberInSeries: string | null;
  readThisFirst: boolean | null;
  readThisWhenever: boolean | null;
};

export type WorkAccessFragment = {
  workId: string;
  manifestations: {
    all: Array<{
      pid: string;
      identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
      access: Array<
        | {
            __typename: "AccessUrl";
            origin: string;
            url: string;
            loginRequired: boolean;
          }
        | { __typename: "DigitalArticleService"; issn: string }
        | {
            __typename: "Ereol";
            origin: string;
            url: string;
            canAlwaysBeLoaned: boolean;
          }
        | { __typename: "InfomediaService" }
        | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
        | { __typename: "Publizon" }
        | { __typename: "RetrieverService"; id: string }
      >;
    }>;
  };
};

export type WorkSmallFragment = {
  workId: string;
  abstract: Array<string> | null;
  genreAndForm: Array<string>;
  titles: {
    full: Array<string>;
    original: Array<string> | null;
    titlePlusLanguage: string | null;
  };
  creators: Array<
    | { __typename: "Corporation"; display: string }
    | { __typename: "Person"; display: string }
  >;
  series: Array<{
    title: string;
    seriesId: string | null;
    isPopular: boolean | null;
    numberInSeries: string | null;
    readThisFirst: boolean | null;
    readThisWhenever: boolean | null;
  }>;
  materialTypes: Array<{
    materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum };
    materialTypeSpecific: { display: string };
  }>;
  workYear: { year: number | null } | null;
  manifestations: {
    all: Array<{
      pid: string;
      genreAndForm: Array<string>;
      source: Array<string>;
      publisher: Array<string>;
      subjects: {
        all: Array<
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
        >;
      };
      titles: { main: Array<string>; original: Array<string> | null };
      fictionNonfiction: {
        display: string;
        code: FictionNonfictionCodeEnum;
      } | null;
      materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
      creators: Array<
        | { __typename: "Corporation"; display: string }
        | { __typename: "Person"; display: string }
      >;
      identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
      contributors: Array<
        | { display: string; roles: Array<{ function: { singular: string } }> }
        | { display: string; roles: Array<{ function: { singular: string } }> }
      >;
      contents: Array<{
        heading: string;
        type: ContentsEntityEnum;
        raw: string | null;
        entries: Array<{
          contributors: Array<string> | null;
          playingTime: string | null;
          title: { display: string };
          creators: {
            persons: Array<{
              display: string;
              firstName: string | null;
              lastName: string | null;
              attributeToName: string | null;
            }> | null;
            corporations: Array<{
              display: string;
              main: string | null;
            }> | null;
          } | null;
          sublevel: Array<{
            contributors: Array<string> | null;
            playingTime: string | null;
            title: { display: string };
            sublevel: Array<{
              contributors: Array<string> | null;
              playingTime: string | null;
              title: { display: string };
            }> | null;
          }> | null;
        }> | null;
      }> | null;
      edition: {
        summary: string;
        publicationYear: { display: string } | null;
      } | null;
      dateFirstEdition: { display: string; year: number | null } | null;
      audience: {
        generalAudience: Array<string>;
        ages: Array<{ display: string }>;
        childrenOrAdults: Array<{
          display: string;
          code: ChildOrAdultCodeEnum;
        }>;
      } | null;
      notes: Array<{ display: Array<string> }>;
      languages: {
        notes: Array<string> | null;
        main: Array<{ display: string; iso639Set1: string }> | null;
      } | null;
      physicalDescription: {
        summaryFull: string | null;
        numberOfPages: number | null;
      } | null;
      hostPublication: { summary: string } | null;
      accessTypes: Array<{ code: AccessTypeCodeEnum }>;
      access: Array<
        | {
            __typename: "AccessUrl";
            origin: string;
            url: string;
            loginRequired: boolean;
            status: LinkStatusEnum;
          }
        | { __typename: "DigitalArticleService"; issn: string }
        | {
            __typename: "Ereol";
            origin: string;
            url: string;
            canAlwaysBeLoaned: boolean;
          }
        | { __typename: "InfomediaService" }
        | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
        | { __typename: "Publizon" }
        | { __typename: "RetrieverService"; id: string }
      >;
      shelfmark: { postfix: string | null; shelfmark: string } | null;
      workYear: { year: number | null } | null;
      catalogueCodes: {
        nationalBibliography: Array<string>;
        otherCatalogues: Array<string>;
      };
    }>;
    latest: {
      pid: string;
      genreAndForm: Array<string>;
      source: Array<string>;
      publisher: Array<string>;
      subjects: {
        all: Array<
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
        >;
      };
      titles: { main: Array<string>; original: Array<string> | null };
      fictionNonfiction: {
        display: string;
        code: FictionNonfictionCodeEnum;
      } | null;
      materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
      creators: Array<
        | { __typename: "Corporation"; display: string }
        | { __typename: "Person"; display: string }
      >;
      identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
      contributors: Array<
        | { display: string; roles: Array<{ function: { singular: string } }> }
        | { display: string; roles: Array<{ function: { singular: string } }> }
      >;
      contents: Array<{
        heading: string;
        type: ContentsEntityEnum;
        raw: string | null;
        entries: Array<{
          contributors: Array<string> | null;
          playingTime: string | null;
          title: { display: string };
          creators: {
            persons: Array<{
              display: string;
              firstName: string | null;
              lastName: string | null;
              attributeToName: string | null;
            }> | null;
            corporations: Array<{
              display: string;
              main: string | null;
            }> | null;
          } | null;
          sublevel: Array<{
            contributors: Array<string> | null;
            playingTime: string | null;
            title: { display: string };
            sublevel: Array<{
              contributors: Array<string> | null;
              playingTime: string | null;
              title: { display: string };
            }> | null;
          }> | null;
        }> | null;
      }> | null;
      edition: {
        summary: string;
        publicationYear: { display: string } | null;
      } | null;
      dateFirstEdition: { display: string; year: number | null } | null;
      audience: {
        generalAudience: Array<string>;
        ages: Array<{ display: string }>;
        childrenOrAdults: Array<{
          display: string;
          code: ChildOrAdultCodeEnum;
        }>;
      } | null;
      notes: Array<{ display: Array<string> }>;
      languages: {
        notes: Array<string> | null;
        main: Array<{ display: string; iso639Set1: string }> | null;
      } | null;
      physicalDescription: {
        summaryFull: string | null;
        numberOfPages: number | null;
      } | null;
      hostPublication: { summary: string } | null;
      accessTypes: Array<{ code: AccessTypeCodeEnum }>;
      access: Array<
        | {
            __typename: "AccessUrl";
            origin: string;
            url: string;
            loginRequired: boolean;
            status: LinkStatusEnum;
          }
        | { __typename: "DigitalArticleService"; issn: string }
        | {
            __typename: "Ereol";
            origin: string;
            url: string;
            canAlwaysBeLoaned: boolean;
          }
        | { __typename: "InfomediaService" }
        | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
        | { __typename: "Publizon" }
        | { __typename: "RetrieverService"; id: string }
      >;
      shelfmark: { postfix: string | null; shelfmark: string } | null;
      workYear: { year: number | null } | null;
      catalogueCodes: {
        nationalBibliography: Array<string>;
        otherCatalogues: Array<string>;
      };
    };
    bestRepresentation: {
      pid: string;
      genreAndForm: Array<string>;
      source: Array<string>;
      publisher: Array<string>;
      subjects: {
        all: Array<
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
        >;
      };
      titles: { main: Array<string>; original: Array<string> | null };
      fictionNonfiction: {
        display: string;
        code: FictionNonfictionCodeEnum;
      } | null;
      materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
      creators: Array<
        | { __typename: "Corporation"; display: string }
        | { __typename: "Person"; display: string }
      >;
      identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
      contributors: Array<
        | { display: string; roles: Array<{ function: { singular: string } }> }
        | { display: string; roles: Array<{ function: { singular: string } }> }
      >;
      contents: Array<{
        heading: string;
        type: ContentsEntityEnum;
        raw: string | null;
        entries: Array<{
          contributors: Array<string> | null;
          playingTime: string | null;
          title: { display: string };
          creators: {
            persons: Array<{
              display: string;
              firstName: string | null;
              lastName: string | null;
              attributeToName: string | null;
            }> | null;
            corporations: Array<{
              display: string;
              main: string | null;
            }> | null;
          } | null;
          sublevel: Array<{
            contributors: Array<string> | null;
            playingTime: string | null;
            title: { display: string };
            sublevel: Array<{
              contributors: Array<string> | null;
              playingTime: string | null;
              title: { display: string };
            }> | null;
          }> | null;
        }> | null;
      }> | null;
      edition: {
        summary: string;
        publicationYear: { display: string } | null;
      } | null;
      dateFirstEdition: { display: string; year: number | null } | null;
      audience: {
        generalAudience: Array<string>;
        ages: Array<{ display: string }>;
        childrenOrAdults: Array<{
          display: string;
          code: ChildOrAdultCodeEnum;
        }>;
      } | null;
      notes: Array<{ display: Array<string> }>;
      languages: {
        notes: Array<string> | null;
        main: Array<{ display: string; iso639Set1: string }> | null;
      } | null;
      physicalDescription: {
        summaryFull: string | null;
        numberOfPages: number | null;
      } | null;
      hostPublication: { summary: string } | null;
      accessTypes: Array<{ code: AccessTypeCodeEnum }>;
      access: Array<
        | {
            __typename: "AccessUrl";
            origin: string;
            url: string;
            loginRequired: boolean;
            status: LinkStatusEnum;
          }
        | { __typename: "DigitalArticleService"; issn: string }
        | {
            __typename: "Ereol";
            origin: string;
            url: string;
            canAlwaysBeLoaned: boolean;
          }
        | { __typename: "InfomediaService" }
        | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
        | { __typename: "Publizon" }
        | { __typename: "RetrieverService"; id: string }
      >;
      shelfmark: { postfix: string | null; shelfmark: string } | null;
      workYear: { year: number | null } | null;
      catalogueCodes: {
        nationalBibliography: Array<string>;
        otherCatalogues: Array<string>;
      };
    };
  };
};

export type WorkMediumFragment = {
  workId: string;
  abstract: Array<string> | null;
  genreAndForm: Array<string>;
  series: Array<{
    title: string;
    seriesId: string | null;
    isPopular: boolean | null;
    numberInSeries: string | null;
    readThisFirst: boolean | null;
    readThisWhenever: boolean | null;
    members: Array<{
      numberInSeries: string | null;
      work: { workId: string; titles: { main: Array<string> } };
    }>;
  }>;
  mainLanguages: Array<{ display: string; iso639Set1: string }>;
  subjects: {
    all: Array<
      | { display: string }
      | { display: string }
      | { display: string }
      | { display: string }
      | { display: string }
      | { display: string }
      | { display: string }
      | { display: string }
    >;
    dbcVerified: Array<
      | { display: string }
      | { display: string }
      | { display: string }
      | { display: string }
      | { display: string }
      | { display: string }
      | { display: string }
      | { display: string }
    >;
  };
  fictionNonfiction: {
    display: string;
    code: FictionNonfictionCodeEnum;
  } | null;
  dk5MainEntry: { display: string; code: string } | null;
  relations: {
    hasReview: Array<{ pid: string }>;
    hasAdaptation: Array<{
      ownerWork: {
        workId: string;
        workTypes: Array<WorkTypeEnum>;
        titles: { main: Array<string> };
      };
    }>;
  };
  titles: {
    full: Array<string>;
    original: Array<string> | null;
    titlePlusLanguage: string | null;
  };
  creators: Array<
    | { __typename: "Corporation"; display: string }
    | { __typename: "Person"; display: string }
  >;
  materialTypes: Array<{
    materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum };
    materialTypeSpecific: { display: string };
  }>;
  workYear: { year: number | null } | null;
  manifestations: {
    all: Array<{
      pid: string;
      genreAndForm: Array<string>;
      source: Array<string>;
      publisher: Array<string>;
      subjects: {
        all: Array<
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
        >;
      };
      titles: { main: Array<string>; original: Array<string> | null };
      fictionNonfiction: {
        display: string;
        code: FictionNonfictionCodeEnum;
      } | null;
      materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
      creators: Array<
        | { __typename: "Corporation"; display: string }
        | { __typename: "Person"; display: string }
      >;
      identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
      contributors: Array<
        | { display: string; roles: Array<{ function: { singular: string } }> }
        | { display: string; roles: Array<{ function: { singular: string } }> }
      >;
      contents: Array<{
        heading: string;
        type: ContentsEntityEnum;
        raw: string | null;
        entries: Array<{
          contributors: Array<string> | null;
          playingTime: string | null;
          title: { display: string };
          creators: {
            persons: Array<{
              display: string;
              firstName: string | null;
              lastName: string | null;
              attributeToName: string | null;
            }> | null;
            corporations: Array<{
              display: string;
              main: string | null;
            }> | null;
          } | null;
          sublevel: Array<{
            contributors: Array<string> | null;
            playingTime: string | null;
            title: { display: string };
            sublevel: Array<{
              contributors: Array<string> | null;
              playingTime: string | null;
              title: { display: string };
            }> | null;
          }> | null;
        }> | null;
      }> | null;
      edition: {
        summary: string;
        publicationYear: { display: string } | null;
      } | null;
      dateFirstEdition: { display: string; year: number | null } | null;
      audience: {
        generalAudience: Array<string>;
        ages: Array<{ display: string }>;
        childrenOrAdults: Array<{
          display: string;
          code: ChildOrAdultCodeEnum;
        }>;
      } | null;
      notes: Array<{ display: Array<string> }>;
      languages: {
        notes: Array<string> | null;
        main: Array<{ display: string; iso639Set1: string }> | null;
      } | null;
      physicalDescription: {
        summaryFull: string | null;
        numberOfPages: number | null;
      } | null;
      hostPublication: { summary: string } | null;
      accessTypes: Array<{ code: AccessTypeCodeEnum }>;
      access: Array<
        | {
            __typename: "AccessUrl";
            origin: string;
            url: string;
            loginRequired: boolean;
            status: LinkStatusEnum;
          }
        | { __typename: "DigitalArticleService"; issn: string }
        | {
            __typename: "Ereol";
            origin: string;
            url: string;
            canAlwaysBeLoaned: boolean;
          }
        | { __typename: "InfomediaService" }
        | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
        | { __typename: "Publizon" }
        | { __typename: "RetrieverService"; id: string }
      >;
      shelfmark: { postfix: string | null; shelfmark: string } | null;
      workYear: { year: number | null } | null;
      catalogueCodes: {
        nationalBibliography: Array<string>;
        otherCatalogues: Array<string>;
      };
    }>;
    latest: {
      pid: string;
      genreAndForm: Array<string>;
      source: Array<string>;
      publisher: Array<string>;
      subjects: {
        all: Array<
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
        >;
      };
      titles: { main: Array<string>; original: Array<string> | null };
      fictionNonfiction: {
        display: string;
        code: FictionNonfictionCodeEnum;
      } | null;
      materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
      creators: Array<
        | { __typename: "Corporation"; display: string }
        | { __typename: "Person"; display: string }
      >;
      identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
      contributors: Array<
        | { display: string; roles: Array<{ function: { singular: string } }> }
        | { display: string; roles: Array<{ function: { singular: string } }> }
      >;
      contents: Array<{
        heading: string;
        type: ContentsEntityEnum;
        raw: string | null;
        entries: Array<{
          contributors: Array<string> | null;
          playingTime: string | null;
          title: { display: string };
          creators: {
            persons: Array<{
              display: string;
              firstName: string | null;
              lastName: string | null;
              attributeToName: string | null;
            }> | null;
            corporations: Array<{
              display: string;
              main: string | null;
            }> | null;
          } | null;
          sublevel: Array<{
            contributors: Array<string> | null;
            playingTime: string | null;
            title: { display: string };
            sublevel: Array<{
              contributors: Array<string> | null;
              playingTime: string | null;
              title: { display: string };
            }> | null;
          }> | null;
        }> | null;
      }> | null;
      edition: {
        summary: string;
        publicationYear: { display: string } | null;
      } | null;
      dateFirstEdition: { display: string; year: number | null } | null;
      audience: {
        generalAudience: Array<string>;
        ages: Array<{ display: string }>;
        childrenOrAdults: Array<{
          display: string;
          code: ChildOrAdultCodeEnum;
        }>;
      } | null;
      notes: Array<{ display: Array<string> }>;
      languages: {
        notes: Array<string> | null;
        main: Array<{ display: string; iso639Set1: string }> | null;
      } | null;
      physicalDescription: {
        summaryFull: string | null;
        numberOfPages: number | null;
      } | null;
      hostPublication: { summary: string } | null;
      accessTypes: Array<{ code: AccessTypeCodeEnum }>;
      access: Array<
        | {
            __typename: "AccessUrl";
            origin: string;
            url: string;
            loginRequired: boolean;
            status: LinkStatusEnum;
          }
        | { __typename: "DigitalArticleService"; issn: string }
        | {
            __typename: "Ereol";
            origin: string;
            url: string;
            canAlwaysBeLoaned: boolean;
          }
        | { __typename: "InfomediaService" }
        | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
        | { __typename: "Publizon" }
        | { __typename: "RetrieverService"; id: string }
      >;
      shelfmark: { postfix: string | null; shelfmark: string } | null;
      workYear: { year: number | null } | null;
      catalogueCodes: {
        nationalBibliography: Array<string>;
        otherCatalogues: Array<string>;
      };
    };
    bestRepresentation: {
      pid: string;
      genreAndForm: Array<string>;
      source: Array<string>;
      publisher: Array<string>;
      subjects: {
        all: Array<
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
          | { display: string }
        >;
      };
      titles: { main: Array<string>; original: Array<string> | null };
      fictionNonfiction: {
        display: string;
        code: FictionNonfictionCodeEnum;
      } | null;
      materialTypes: Array<{ materialTypeSpecific: { display: string } }>;
      creators: Array<
        | { __typename: "Corporation"; display: string }
        | { __typename: "Person"; display: string }
      >;
      identifiers: Array<{ type: IdentifierTypeEnum; value: string }>;
      contributors: Array<
        | { display: string; roles: Array<{ function: { singular: string } }> }
        | { display: string; roles: Array<{ function: { singular: string } }> }
      >;
      contents: Array<{
        heading: string;
        type: ContentsEntityEnum;
        raw: string | null;
        entries: Array<{
          contributors: Array<string> | null;
          playingTime: string | null;
          title: { display: string };
          creators: {
            persons: Array<{
              display: string;
              firstName: string | null;
              lastName: string | null;
              attributeToName: string | null;
            }> | null;
            corporations: Array<{
              display: string;
              main: string | null;
            }> | null;
          } | null;
          sublevel: Array<{
            contributors: Array<string> | null;
            playingTime: string | null;
            title: { display: string };
            sublevel: Array<{
              contributors: Array<string> | null;
              playingTime: string | null;
              title: { display: string };
            }> | null;
          }> | null;
        }> | null;
      }> | null;
      edition: {
        summary: string;
        publicationYear: { display: string } | null;
      } | null;
      dateFirstEdition: { display: string; year: number | null } | null;
      audience: {
        generalAudience: Array<string>;
        ages: Array<{ display: string }>;
        childrenOrAdults: Array<{
          display: string;
          code: ChildOrAdultCodeEnum;
        }>;
      } | null;
      notes: Array<{ display: Array<string> }>;
      languages: {
        notes: Array<string> | null;
        main: Array<{ display: string; iso639Set1: string }> | null;
      } | null;
      physicalDescription: {
        summaryFull: string | null;
        numberOfPages: number | null;
      } | null;
      hostPublication: { summary: string } | null;
      accessTypes: Array<{ code: AccessTypeCodeEnum }>;
      access: Array<
        | {
            __typename: "AccessUrl";
            origin: string;
            url: string;
            loginRequired: boolean;
            status: LinkStatusEnum;
          }
        | { __typename: "DigitalArticleService"; issn: string }
        | {
            __typename: "Ereol";
            origin: string;
            url: string;
            canAlwaysBeLoaned: boolean;
          }
        | { __typename: "InfomediaService" }
        | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
        | { __typename: "Publizon" }
        | { __typename: "RetrieverService"; id: string }
      >;
      shelfmark: { postfix: string | null; shelfmark: string } | null;
      workYear: { year: number | null } | null;
      catalogueCodes: {
        nationalBibliography: Array<string>;
        otherCatalogues: Array<string>;
      };
    };
  };
};

export type WithLanguagesFragment = {
  languages: {
    main: Array<{ display: string; iso639Set1: string }> | null;
  } | null;
};

export type ReviewAccessUrlFragment = { url: string; origin: string };

export type ReviewRetrieverServiceFragment = { id: string };

export type ManifestationMaterialTypeFragment = {
  materialTypeSpecific: { display: string };
};

export type ManifestationAccessUrlFragment = {
  origin: string;
  url: string;
  loginRequired: boolean;
  status: LinkStatusEnum;
};

export type ManifestationShelfmarkFragment = {
  postfix: string | null;
  shelfmark: string;
};

export type WorkRelationsFragment = {
  hasReview: Array<{ pid: string }>;
  hasAdaptation: Array<{
    ownerWork: {
      workId: string;
      workTypes: Array<WorkTypeEnum>;
      titles: { main: Array<string> };
    };
  }>;
};

export class TypedDocumentString<TResult, TVariables>
  extends String
  implements DocumentTypeDecoration<TResult, TVariables>
{
  __apiType?: NonNullable<
    DocumentTypeDecoration<TResult, TVariables>["__apiType"]
  >;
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
export const ComplexSearchFacetValueFieldsFragmentDoc = new TypedDocumentString(
  `
    fragment ComplexSearchFacetValueFields on ComplexSearchFacetValue {
  key
  score
}
    `,
  { fragmentName: "ComplexSearchFacetValueFields" }
);
export const DashboardRecommendationWorkFragmentDoc = new TypedDocumentString(
  `
    fragment DashboardRecommendationWork on Work {
  workId
  titles {
    full
  }
  creators {
    display
  }
  manifestations {
    bestRepresentation {
      cover {
        large {
          url
        }
      }
    }
  }
}
    `,
  { fragmentName: "DashboardRecommendationWork" }
);
export const DashboardBlueRecommendationWorkFragmentDoc =
  new TypedDocumentString(
    `
    fragment DashboardBlueRecommendationWork on Work {
  ...DashboardRecommendationWork
  manifestations {
    all {
      materialTypes {
        materialTypeGeneral {
          code
        }
        materialTypeSpecific {
          display
        }
      }
      access {
        __typename
        ... on Ereol {
          canAlwaysBeLoaned
        }
      }
    }
  }
}
    fragment DashboardRecommendationWork on Work {
  workId
  titles {
    full
  }
  creators {
    display
  }
  manifestations {
    bestRepresentation {
      cover {
        large {
          url
        }
      }
    }
  }
}`,
    { fragmentName: "DashboardBlueRecommendationWork" }
  );
export const WithLanguagesFragmentDoc = new TypedDocumentString(
  `
    fragment WithLanguages on Manifestation {
  languages {
    main {
      display
      iso639Set1
    }
  }
}
    `,
  { fragmentName: "WithLanguages" }
);
export const ManifestationBasicDetailsFragmentDoc = new TypedDocumentString(
  `
    fragment ManifestationBasicDetails on Manifestation {
  ...WithLanguages
  pid
  titles {
    full
  }
  abstract
  materialTypes {
    materialTypeSpecific {
      display
    }
  }
  creators {
    display
  }
  edition {
    publicationYear {
      display
    }
  }
  series {
    title
    numberInSeries
  }
}
    fragment WithLanguages on Manifestation {
  languages {
    main {
      display
      iso639Set1
    }
  }
}`,
  { fragmentName: "ManifestationBasicDetails" }
);
export const FacetValueFieldsFragmentDoc = new TypedDocumentString(
  `
    fragment FacetValueFields on FacetValue {
  key
  term
  score
  traceId
}
    `,
  { fragmentName: "FacetValueFields" }
);
export const FacetResultFieldsFragmentDoc = new TypedDocumentString(
  `
    fragment FacetResultFields on FacetResult {
  name
  type
  values(limit: $facetLimit) {
    ...FacetValueFields
  }
}
    fragment FacetValueFields on FacetValue {
  key
  term
  score
  traceId
}`,
  { fragmentName: "FacetResultFields" }
);
export const CoverImagesFragmentDoc = new TypedDocumentString(
  `
    fragment CoverImages on Cover {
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
    `,
  { fragmentName: "CoverImages" }
);
export const ManifestationCoverFragmentDoc = new TypedDocumentString(
  `
    fragment ManifestationCover on Manifestation {
  pid
  cover {
    ...CoverImages
  }
}
    fragment CoverImages on Cover {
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
}`,
  { fragmentName: "ManifestationCover" }
);
export const ReviewRetrieverServiceFragmentDoc = new TypedDocumentString(
  `
    fragment ReviewRetrieverService on RetrieverService {
  id
}
    `,
  { fragmentName: "ReviewRetrieverService" }
);
export const ReviewAccessUrlFragmentDoc = new TypedDocumentString(
  `
    fragment ReviewAccessUrl on AccessUrl {
  url
  origin
}
    `,
  { fragmentName: "ReviewAccessUrl" }
);
export const ManifestationReviewFieldsFragmentDoc = new TypedDocumentString(
  `
    fragment ManifestationReviewFields on Manifestation {
  pid
  recordCreationDate
  creators {
    display
  }
  access {
    __typename
    ...ReviewRetrieverService
    ... on DigitalArticleService {
      issn
    }
    ...ReviewAccessUrl
  }
  edition {
    publicationYear {
      display
    }
  }
  hostPublication {
    title
    issue
  }
  creators {
    display
  }
  physicalDescription {
    summaryFull
  }
  dateFirstEdition {
    display
  }
  workYear {
    display
  }
  review {
    rating
    reviewByLibrarians {
      content
      heading
      type
      manifestations {
        pid
        titles {
          main
        }
      }
    }
  }
}
    fragment ReviewAccessUrl on AccessUrl {
  url
  origin
}
fragment ReviewRetrieverService on RetrieverService {
  id
}`,
  { fragmentName: "ManifestationReviewFields" }
);
export const ManifestationsAccessFragmentDoc = new TypedDocumentString(
  `
    fragment ManifestationsAccess on Manifestations {
  all {
    pid
    identifiers {
      type
      value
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
}
    `,
  { fragmentName: "ManifestationsAccess" }
);
export const WorkAccessFragmentDoc = new TypedDocumentString(
  `
    fragment WorkAccess on Work {
  workId
  manifestations {
    ...ManifestationsAccess
  }
}
    fragment ManifestationsAccess on Manifestations {
  all {
    pid
    identifiers {
      type
      value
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
}`,
  { fragmentName: "WorkAccess" }
);
export const SeriesSimpleFragmentDoc = new TypedDocumentString(
  `
    fragment SeriesSimple on Series {
  title
  seriesId
  isPopular
  numberInSeries
  readThisFirst
  readThisWhenever
}
    `,
  { fragmentName: "SeriesSimple" }
);
export const ManifestationMaterialTypeFragmentDoc = new TypedDocumentString(
  `
    fragment ManifestationMaterialType on MaterialType {
  materialTypeSpecific {
    display
  }
}
    `,
  { fragmentName: "ManifestationMaterialType" }
);
export const ManifestationAccessUrlFragmentDoc = new TypedDocumentString(
  `
    fragment ManifestationAccessUrl on AccessUrl {
  origin
  url
  loginRequired
  status
}
    `,
  { fragmentName: "ManifestationAccessUrl" }
);
export const ManifestationShelfmarkFragmentDoc = new TypedDocumentString(
  `
    fragment ManifestationShelfmark on Shelfmark {
  postfix
  shelfmark
}
    `,
  { fragmentName: "ManifestationShelfmark" }
);
export const ManifestationsSimpleFieldsFragmentDoc = new TypedDocumentString(
  `
    fragment ManifestationsSimpleFields on Manifestation {
  pid
  genreAndForm
  source
  subjects {
    all {
      display
    }
  }
  ...WithLanguages
  titles {
    main
    original
  }
  fictionNonfiction {
    display
    code
  }
  materialTypes {
    ...ManifestationMaterialType
  }
  creators {
    display
    __typename
  }
  publisher
  identifiers {
    type
    value
  }
  contributors {
    display
    roles {
      function {
        singular
      }
    }
  }
  contents {
    heading
    type
    raw
    entries {
      title {
        display
      }
      creators {
        persons {
          display
          firstName
          lastName
          attributeToName
        }
        corporations {
          display
          main
        }
      }
      contributors
      playingTime
      sublevel {
        title {
          display
        }
        contributors
        playingTime
        sublevel {
          title {
            display
          }
          contributors
          playingTime
        }
      }
    }
  }
  edition {
    summary
    publicationYear {
      display
    }
  }
  dateFirstEdition {
    display
    year
  }
  audience {
    generalAudience
    ages {
      display
    }
    childrenOrAdults {
      display
      code
    }
  }
  notes {
    display
  }
  languages {
    notes
  }
  physicalDescription {
    summaryFull
    numberOfPages
  }
  hostPublication {
    summary
  }
  accessTypes {
    code
  }
  access {
    __typename
    ...ManifestationAccessUrl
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
  shelfmark {
    ...ManifestationShelfmark
  }
  workYear {
    year
  }
  catalogueCodes {
    nationalBibliography
    otherCatalogues
  }
}
    fragment WithLanguages on Manifestation {
  languages {
    main {
      display
      iso639Set1
    }
  }
}
fragment ManifestationMaterialType on MaterialType {
  materialTypeSpecific {
    display
  }
}
fragment ManifestationAccessUrl on AccessUrl {
  origin
  url
  loginRequired
  status
}
fragment ManifestationShelfmark on Shelfmark {
  postfix
  shelfmark
}`,
  { fragmentName: "ManifestationsSimpleFields" }
);
export const ManifestationsSimpleFragmentDoc = new TypedDocumentString(
  `
    fragment ManifestationsSimple on Manifestations {
  all {
    ...ManifestationsSimpleFields
  }
  latest {
    ...ManifestationsSimpleFields
  }
  bestRepresentation {
    ...ManifestationsSimpleFields
  }
}
    fragment ManifestationsSimpleFields on Manifestation {
  pid
  genreAndForm
  source
  subjects {
    all {
      display
    }
  }
  ...WithLanguages
  titles {
    main
    original
  }
  fictionNonfiction {
    display
    code
  }
  materialTypes {
    ...ManifestationMaterialType
  }
  creators {
    display
    __typename
  }
  publisher
  identifiers {
    type
    value
  }
  contributors {
    display
    roles {
      function {
        singular
      }
    }
  }
  contents {
    heading
    type
    raw
    entries {
      title {
        display
      }
      creators {
        persons {
          display
          firstName
          lastName
          attributeToName
        }
        corporations {
          display
          main
        }
      }
      contributors
      playingTime
      sublevel {
        title {
          display
        }
        contributors
        playingTime
        sublevel {
          title {
            display
          }
          contributors
          playingTime
        }
      }
    }
  }
  edition {
    summary
    publicationYear {
      display
    }
  }
  dateFirstEdition {
    display
    year
  }
  audience {
    generalAudience
    ages {
      display
    }
    childrenOrAdults {
      display
      code
    }
  }
  notes {
    display
  }
  languages {
    notes
  }
  physicalDescription {
    summaryFull
    numberOfPages
  }
  hostPublication {
    summary
  }
  accessTypes {
    code
  }
  access {
    __typename
    ...ManifestationAccessUrl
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
  shelfmark {
    ...ManifestationShelfmark
  }
  workYear {
    year
  }
  catalogueCodes {
    nationalBibliography
    otherCatalogues
  }
}
fragment WithLanguages on Manifestation {
  languages {
    main {
      display
      iso639Set1
    }
  }
}
fragment ManifestationMaterialType on MaterialType {
  materialTypeSpecific {
    display
  }
}
fragment ManifestationAccessUrl on AccessUrl {
  origin
  url
  loginRequired
  status
}
fragment ManifestationShelfmark on Shelfmark {
  postfix
  shelfmark
}`,
  { fragmentName: "ManifestationsSimple" }
);
export const WorkSmallFragmentDoc = new TypedDocumentString(
  `
    fragment WorkSmall on Work {
  workId
  titles {
    full
    original
    titlePlusLanguage
  }
  abstract
  creators {
    display
    __typename
  }
  series {
    ...SeriesSimple
  }
  materialTypes {
    materialTypeGeneral {
      code
    }
    materialTypeSpecific {
      display
    }
  }
  workYear {
    year
  }
  genreAndForm
  manifestations {
    ...ManifestationsSimple
  }
}
    fragment ManifestationsSimple on Manifestations {
  all {
    ...ManifestationsSimpleFields
  }
  latest {
    ...ManifestationsSimpleFields
  }
  bestRepresentation {
    ...ManifestationsSimpleFields
  }
}
fragment ManifestationsSimpleFields on Manifestation {
  pid
  genreAndForm
  source
  subjects {
    all {
      display
    }
  }
  ...WithLanguages
  titles {
    main
    original
  }
  fictionNonfiction {
    display
    code
  }
  materialTypes {
    ...ManifestationMaterialType
  }
  creators {
    display
    __typename
  }
  publisher
  identifiers {
    type
    value
  }
  contributors {
    display
    roles {
      function {
        singular
      }
    }
  }
  contents {
    heading
    type
    raw
    entries {
      title {
        display
      }
      creators {
        persons {
          display
          firstName
          lastName
          attributeToName
        }
        corporations {
          display
          main
        }
      }
      contributors
      playingTime
      sublevel {
        title {
          display
        }
        contributors
        playingTime
        sublevel {
          title {
            display
          }
          contributors
          playingTime
        }
      }
    }
  }
  edition {
    summary
    publicationYear {
      display
    }
  }
  dateFirstEdition {
    display
    year
  }
  audience {
    generalAudience
    ages {
      display
    }
    childrenOrAdults {
      display
      code
    }
  }
  notes {
    display
  }
  languages {
    notes
  }
  physicalDescription {
    summaryFull
    numberOfPages
  }
  hostPublication {
    summary
  }
  accessTypes {
    code
  }
  access {
    __typename
    ...ManifestationAccessUrl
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
  shelfmark {
    ...ManifestationShelfmark
  }
  workYear {
    year
  }
  catalogueCodes {
    nationalBibliography
    otherCatalogues
  }
}
fragment SeriesSimple on Series {
  title
  seriesId
  isPopular
  numberInSeries
  readThisFirst
  readThisWhenever
}
fragment WithLanguages on Manifestation {
  languages {
    main {
      display
      iso639Set1
    }
  }
}
fragment ManifestationMaterialType on MaterialType {
  materialTypeSpecific {
    display
  }
}
fragment ManifestationAccessUrl on AccessUrl {
  origin
  url
  loginRequired
  status
}
fragment ManifestationShelfmark on Shelfmark {
  postfix
  shelfmark
}`,
  { fragmentName: "WorkSmall" }
);
export const WorkRelationsFragmentDoc = new TypedDocumentString(
  `
    fragment WorkRelations on Relations {
  hasReview {
    pid
  }
  hasAdaptation {
    ownerWork {
      workId
      workTypes
      titles {
        main
      }
    }
  }
}
    `,
  { fragmentName: "WorkRelations" }
);
export const WorkMediumFragmentDoc = new TypedDocumentString(
  `
    fragment WorkMedium on Work {
  ...WorkSmall
  series {
    members(limit: 1000) {
      numberInSeries
      work {
        workId
        titles {
          main
        }
      }
    }
  }
  mainLanguages {
    display
    iso639Set1
  }
  subjects {
    all {
      display
    }
    dbcVerified {
      display
    }
  }
  fictionNonfiction {
    display
    code
  }
  dk5MainEntry {
    display
    code
  }
  relations {
    ...WorkRelations
  }
}
    fragment ManifestationsSimple on Manifestations {
  all {
    ...ManifestationsSimpleFields
  }
  latest {
    ...ManifestationsSimpleFields
  }
  bestRepresentation {
    ...ManifestationsSimpleFields
  }
}
fragment ManifestationsSimpleFields on Manifestation {
  pid
  genreAndForm
  source
  subjects {
    all {
      display
    }
  }
  ...WithLanguages
  titles {
    main
    original
  }
  fictionNonfiction {
    display
    code
  }
  materialTypes {
    ...ManifestationMaterialType
  }
  creators {
    display
    __typename
  }
  publisher
  identifiers {
    type
    value
  }
  contributors {
    display
    roles {
      function {
        singular
      }
    }
  }
  contents {
    heading
    type
    raw
    entries {
      title {
        display
      }
      creators {
        persons {
          display
          firstName
          lastName
          attributeToName
        }
        corporations {
          display
          main
        }
      }
      contributors
      playingTime
      sublevel {
        title {
          display
        }
        contributors
        playingTime
        sublevel {
          title {
            display
          }
          contributors
          playingTime
        }
      }
    }
  }
  edition {
    summary
    publicationYear {
      display
    }
  }
  dateFirstEdition {
    display
    year
  }
  audience {
    generalAudience
    ages {
      display
    }
    childrenOrAdults {
      display
      code
    }
  }
  notes {
    display
  }
  languages {
    notes
  }
  physicalDescription {
    summaryFull
    numberOfPages
  }
  hostPublication {
    summary
  }
  accessTypes {
    code
  }
  access {
    __typename
    ...ManifestationAccessUrl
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
  shelfmark {
    ...ManifestationShelfmark
  }
  workYear {
    year
  }
  catalogueCodes {
    nationalBibliography
    otherCatalogues
  }
}
fragment SeriesSimple on Series {
  title
  seriesId
  isPopular
  numberInSeries
  readThisFirst
  readThisWhenever
}
fragment WorkSmall on Work {
  workId
  titles {
    full
    original
    titlePlusLanguage
  }
  abstract
  creators {
    display
    __typename
  }
  series {
    ...SeriesSimple
  }
  materialTypes {
    materialTypeGeneral {
      code
    }
    materialTypeSpecific {
      display
    }
  }
  workYear {
    year
  }
  genreAndForm
  manifestations {
    ...ManifestationsSimple
  }
}
fragment WithLanguages on Manifestation {
  languages {
    main {
      display
      iso639Set1
    }
  }
}
fragment ManifestationMaterialType on MaterialType {
  materialTypeSpecific {
    display
  }
}
fragment ManifestationAccessUrl on AccessUrl {
  origin
  url
  loginRequired
  status
}
fragment ManifestationShelfmark on Shelfmark {
  postfix
  shelfmark
}
fragment WorkRelations on Relations {
  hasReview {
    pid
  }
  hasAdaptation {
    ownerWork {
      workId
      workTypes
      titles {
        main
      }
    }
  }
}`,
  { fragmentName: "WorkMedium" }
);
export const ComplexFacetSearchDocument = new TypedDocumentString(`
    query complexFacetSearch($cql: String!, $facets: ComplexSearchFacetsInput, $filters: ComplexSearchFiltersInput) {
  complexSearch(cql: $cql, filters: $filters, facets: $facets) {
    facets {
      name
      values {
        ...ComplexSearchFacetValueFields
      }
    }
  }
}
    fragment ComplexSearchFacetValueFields on ComplexSearchFacetValue {
  key
  score
}`);

export const useComplexFacetSearchQuery = <
  TData = ComplexFacetSearchQuery,
  TError = unknown
>(
  variables: ComplexFacetSearchQueryVariables,
  options?: Omit<
    UseQueryOptions<ComplexFacetSearchQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseQueryOptions<
      ComplexFacetSearchQuery,
      TError,
      TData
    >["queryKey"];
  }
) => {
  return useQuery<ComplexFacetSearchQuery, TError, TData>({
    queryKey: ["complexFacetSearch", variables],
    queryFn: fetcher<ComplexFacetSearchQuery, ComplexFacetSearchQueryVariables>(
      ComplexFacetSearchDocument,
      variables
    ),
    ...options
  });
};

export const ComplexSuggestDocument = new TypedDocumentString(`
    query complexSuggest($q: String!, $type: ComplexSuggestionTypeEnum!) {
  complexSuggest(q: $q, type: $type) {
    result {
      type
      term
      traceId
    }
  }
}
    `);

export const useComplexSuggestQuery = <
  TData = ComplexSuggestQuery,
  TError = unknown
>(
  variables: ComplexSuggestQueryVariables,
  options?: Omit<
    UseQueryOptions<ComplexSuggestQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseQueryOptions<ComplexSuggestQuery, TError, TData>["queryKey"];
  }
) => {
  return useQuery<ComplexSuggestQuery, TError, TData>({
    queryKey: ["complexSuggest", variables],
    queryFn: fetcher<ComplexSuggestQuery, ComplexSuggestQueryVariables>(
      ComplexSuggestDocument,
      variables
    ),
    ...options
  });
};

export const GetDashboardBlueRecommendationsDocument = new TypedDocumentString(`
    query getDashboardBlueRecommendations($firstId: String!, $secondId: String!, $thirdId: String!, $limit: Int!) {
  first: recommend(id: $firstId, limit: $limit) {
    result {
      work {
        ...DashboardBlueRecommendationWork
      }
    }
  }
  second: recommend(id: $secondId, limit: $limit) {
    result {
      work {
        ...DashboardBlueRecommendationWork
      }
    }
  }
  third: recommend(id: $thirdId, limit: $limit) {
    result {
      work {
        ...DashboardBlueRecommendationWork
      }
    }
  }
}
    fragment DashboardBlueRecommendationWork on Work {
  ...DashboardRecommendationWork
  manifestations {
    all {
      materialTypes {
        materialTypeGeneral {
          code
        }
        materialTypeSpecific {
          display
        }
      }
      access {
        __typename
        ... on Ereol {
          canAlwaysBeLoaned
        }
      }
    }
  }
}
fragment DashboardRecommendationWork on Work {
  workId
  titles {
    full
  }
  creators {
    display
  }
  manifestations {
    bestRepresentation {
      cover {
        large {
          url
        }
      }
    }
  }
}`);

export const useGetDashboardBlueRecommendationsQuery = <
  TData = GetDashboardBlueRecommendationsQuery,
  TError = unknown
>(
  variables: GetDashboardBlueRecommendationsQueryVariables,
  options?: Omit<
    UseQueryOptions<GetDashboardBlueRecommendationsQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseQueryOptions<
      GetDashboardBlueRecommendationsQuery,
      TError,
      TData
    >["queryKey"];
  }
) => {
  return useQuery<GetDashboardBlueRecommendationsQuery, TError, TData>({
    queryKey: ["getDashboardBlueRecommendations", variables],
    queryFn: fetcher<
      GetDashboardBlueRecommendationsQuery,
      GetDashboardBlueRecommendationsQueryVariables
    >(GetDashboardBlueRecommendationsDocument, variables),
    ...options
  });
};

export const GetDashboardRecommendationSourceDocument =
  new TypedDocumentString(`
    query getDashboardRecommendationSource($faust: String, $id: String) {
  work(faust: $faust, id: $id) {
    workId
    titles {
      full
    }
  }
}
    `);

export const useGetDashboardRecommendationSourceQuery = <
  TData = GetDashboardRecommendationSourceQuery,
  TError = unknown
>(
  variables?: GetDashboardRecommendationSourceQueryVariables,
  options?: Omit<
    UseQueryOptions<GetDashboardRecommendationSourceQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseQueryOptions<
      GetDashboardRecommendationSourceQuery,
      TError,
      TData
    >["queryKey"];
  }
) => {
  return useQuery<GetDashboardRecommendationSourceQuery, TError, TData>({
    queryKey:
      variables === undefined
        ? ["getDashboardRecommendationSource"]
        : ["getDashboardRecommendationSource", variables],
    queryFn: fetcher<
      GetDashboardRecommendationSourceQuery,
      GetDashboardRecommendationSourceQueryVariables
    >(GetDashboardRecommendationSourceDocument, variables),
    ...options
  });
};

export const GetDashboardRecommendationSourceByIsbnDocument =
  new TypedDocumentString(`
    query getDashboardRecommendationSourceByIsbn($cql: String!) {
  complexSearch(cql: $cql, filters: {}) {
    works(offset: 0, limit: 1) {
      workId
      titles {
        full
      }
    }
  }
}
    `);

export const useGetDashboardRecommendationSourceByIsbnQuery = <
  TData = GetDashboardRecommendationSourceByIsbnQuery,
  TError = unknown
>(
  variables: GetDashboardRecommendationSourceByIsbnQueryVariables,
  options?: Omit<
    UseQueryOptions<GetDashboardRecommendationSourceByIsbnQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseQueryOptions<
      GetDashboardRecommendationSourceByIsbnQuery,
      TError,
      TData
    >["queryKey"];
  }
) => {
  return useQuery<GetDashboardRecommendationSourceByIsbnQuery, TError, TData>({
    queryKey: ["getDashboardRecommendationSourceByIsbn", variables],
    queryFn: fetcher<
      GetDashboardRecommendationSourceByIsbnQuery,
      GetDashboardRecommendationSourceByIsbnQueryVariables
    >(GetDashboardRecommendationSourceByIsbnDocument, variables),
    ...options
  });
};

export const GetDashboardRecommendationsDocument = new TypedDocumentString(`
    query getDashboardRecommendations($id: String!, $limit: Int!) {
  recommend(id: $id, limit: $limit) {
    result {
      work {
        ...DashboardRecommendationWork
      }
    }
  }
}
    fragment DashboardRecommendationWork on Work {
  workId
  titles {
    full
  }
  creators {
    display
  }
  manifestations {
    bestRepresentation {
      cover {
        large {
          url
        }
      }
    }
  }
}`);

export const useGetDashboardRecommendationsQuery = <
  TData = GetDashboardRecommendationsQuery,
  TError = unknown
>(
  variables: GetDashboardRecommendationsQueryVariables,
  options?: Omit<
    UseQueryOptions<GetDashboardRecommendationsQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseQueryOptions<
      GetDashboardRecommendationsQuery,
      TError,
      TData
    >["queryKey"];
  }
) => {
  return useQuery<GetDashboardRecommendationsQuery, TError, TData>({
    queryKey: ["getDashboardRecommendations", variables],
    queryFn: fetcher<
      GetDashboardRecommendationsQuery,
      GetDashboardRecommendationsQueryVariables
    >(GetDashboardRecommendationsDocument, variables),
    ...options
  });
};

export const GetSmallWorkDocument = new TypedDocumentString(`
    query getSmallWork($id: String!) {
  work(id: $id) {
    ...WorkSmall
  }
}
    fragment ManifestationsSimple on Manifestations {
  all {
    ...ManifestationsSimpleFields
  }
  latest {
    ...ManifestationsSimpleFields
  }
  bestRepresentation {
    ...ManifestationsSimpleFields
  }
}
fragment ManifestationsSimpleFields on Manifestation {
  pid
  genreAndForm
  source
  subjects {
    all {
      display
    }
  }
  ...WithLanguages
  titles {
    main
    original
  }
  fictionNonfiction {
    display
    code
  }
  materialTypes {
    ...ManifestationMaterialType
  }
  creators {
    display
    __typename
  }
  publisher
  identifiers {
    type
    value
  }
  contributors {
    display
    roles {
      function {
        singular
      }
    }
  }
  contents {
    heading
    type
    raw
    entries {
      title {
        display
      }
      creators {
        persons {
          display
          firstName
          lastName
          attributeToName
        }
        corporations {
          display
          main
        }
      }
      contributors
      playingTime
      sublevel {
        title {
          display
        }
        contributors
        playingTime
        sublevel {
          title {
            display
          }
          contributors
          playingTime
        }
      }
    }
  }
  edition {
    summary
    publicationYear {
      display
    }
  }
  dateFirstEdition {
    display
    year
  }
  audience {
    generalAudience
    ages {
      display
    }
    childrenOrAdults {
      display
      code
    }
  }
  notes {
    display
  }
  languages {
    notes
  }
  physicalDescription {
    summaryFull
    numberOfPages
  }
  hostPublication {
    summary
  }
  accessTypes {
    code
  }
  access {
    __typename
    ...ManifestationAccessUrl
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
  shelfmark {
    ...ManifestationShelfmark
  }
  workYear {
    year
  }
  catalogueCodes {
    nationalBibliography
    otherCatalogues
  }
}
fragment SeriesSimple on Series {
  title
  seriesId
  isPopular
  numberInSeries
  readThisFirst
  readThisWhenever
}
fragment WorkSmall on Work {
  workId
  titles {
    full
    original
    titlePlusLanguage
  }
  abstract
  creators {
    display
    __typename
  }
  series {
    ...SeriesSimple
  }
  materialTypes {
    materialTypeGeneral {
      code
    }
    materialTypeSpecific {
      display
    }
  }
  workYear {
    year
  }
  genreAndForm
  manifestations {
    ...ManifestationsSimple
  }
}
fragment WithLanguages on Manifestation {
  languages {
    main {
      display
      iso639Set1
    }
  }
}
fragment ManifestationMaterialType on MaterialType {
  materialTypeSpecific {
    display
  }
}
fragment ManifestationAccessUrl on AccessUrl {
  origin
  url
  loginRequired
  status
}
fragment ManifestationShelfmark on Shelfmark {
  postfix
  shelfmark
}`);

export const useGetSmallWorkQuery = <
  TData = GetSmallWorkQuery,
  TError = unknown
>(
  variables: GetSmallWorkQueryVariables,
  options?: Omit<
    UseQueryOptions<GetSmallWorkQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseQueryOptions<GetSmallWorkQuery, TError, TData>["queryKey"];
  }
) => {
  return useQuery<GetSmallWorkQuery, TError, TData>({
    queryKey: ["getSmallWork", variables],
    queryFn: fetcher<GetSmallWorkQuery, GetSmallWorkQueryVariables>(
      GetSmallWorkDocument,
      variables
    ),
    ...options
  });
};

export const GetManifestationViaMaterialByFaustDocument =
  new TypedDocumentString(`
    query getManifestationViaMaterialByFaust($faust: String!) {
  manifestation(faust: $faust) {
    ...ManifestationBasicDetails
  }
}
    fragment ManifestationBasicDetails on Manifestation {
  ...WithLanguages
  pid
  titles {
    full
  }
  abstract
  materialTypes {
    materialTypeSpecific {
      display
    }
  }
  creators {
    display
  }
  edition {
    publicationYear {
      display
    }
  }
  series {
    title
    numberInSeries
  }
}
fragment WithLanguages on Manifestation {
  languages {
    main {
      display
      iso639Set1
    }
  }
}`);

export const useGetManifestationViaMaterialByFaustQuery = <
  TData = GetManifestationViaMaterialByFaustQuery,
  TError = unknown
>(
  variables: GetManifestationViaMaterialByFaustQueryVariables,
  options?: Omit<
    UseQueryOptions<GetManifestationViaMaterialByFaustQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseQueryOptions<
      GetManifestationViaMaterialByFaustQuery,
      TError,
      TData
    >["queryKey"];
  }
) => {
  return useQuery<GetManifestationViaMaterialByFaustQuery, TError, TData>({
    queryKey: ["getManifestationViaMaterialByFaust", variables],
    queryFn: fetcher<
      GetManifestationViaMaterialByFaustQuery,
      GetManifestationViaMaterialByFaustQueryVariables
    >(GetManifestationViaMaterialByFaustDocument, variables),
    ...options
  });
};

export const GetManifestationViaBestRepresentationByFaustDocument =
  new TypedDocumentString(`
    query getManifestationViaBestRepresentationByFaust($faust: String!) {
  manifestation(faust: $faust) {
    ownerWork {
      manifestations {
        bestRepresentation {
          ...ManifestationBasicDetails
        }
      }
    }
  }
}
    fragment ManifestationBasicDetails on Manifestation {
  ...WithLanguages
  pid
  titles {
    full
  }
  abstract
  materialTypes {
    materialTypeSpecific {
      display
    }
  }
  creators {
    display
  }
  edition {
    publicationYear {
      display
    }
  }
  series {
    title
    numberInSeries
  }
}
fragment WithLanguages on Manifestation {
  languages {
    main {
      display
      iso639Set1
    }
  }
}`);

export const useGetManifestationViaBestRepresentationByFaustQuery = <
  TData = GetManifestationViaBestRepresentationByFaustQuery,
  TError = unknown
>(
  variables: GetManifestationViaBestRepresentationByFaustQueryVariables,
  options?: Omit<
    UseQueryOptions<
      GetManifestationViaBestRepresentationByFaustQuery,
      TError,
      TData
    >,
    "queryKey"
  > & {
    queryKey?: UseQueryOptions<
      GetManifestationViaBestRepresentationByFaustQuery,
      TError,
      TData
    >["queryKey"];
  }
) => {
  return useQuery<
    GetManifestationViaBestRepresentationByFaustQuery,
    TError,
    TData
  >({
    queryKey: ["getManifestationViaBestRepresentationByFaust", variables],
    queryFn: fetcher<
      GetManifestationViaBestRepresentationByFaustQuery,
      GetManifestationViaBestRepresentationByFaustQueryVariables
    >(GetManifestationViaBestRepresentationByFaustDocument, variables),
    ...options
  });
};

export const GetMaterialDocument = new TypedDocumentString(`
    query getMaterial($wid: String!) {
  work(id: $wid) {
    ...WorkMedium
  }
}
    fragment ManifestationsSimple on Manifestations {
  all {
    ...ManifestationsSimpleFields
  }
  latest {
    ...ManifestationsSimpleFields
  }
  bestRepresentation {
    ...ManifestationsSimpleFields
  }
}
fragment ManifestationsSimpleFields on Manifestation {
  pid
  genreAndForm
  source
  subjects {
    all {
      display
    }
  }
  ...WithLanguages
  titles {
    main
    original
  }
  fictionNonfiction {
    display
    code
  }
  materialTypes {
    ...ManifestationMaterialType
  }
  creators {
    display
    __typename
  }
  publisher
  identifiers {
    type
    value
  }
  contributors {
    display
    roles {
      function {
        singular
      }
    }
  }
  contents {
    heading
    type
    raw
    entries {
      title {
        display
      }
      creators {
        persons {
          display
          firstName
          lastName
          attributeToName
        }
        corporations {
          display
          main
        }
      }
      contributors
      playingTime
      sublevel {
        title {
          display
        }
        contributors
        playingTime
        sublevel {
          title {
            display
          }
          contributors
          playingTime
        }
      }
    }
  }
  edition {
    summary
    publicationYear {
      display
    }
  }
  dateFirstEdition {
    display
    year
  }
  audience {
    generalAudience
    ages {
      display
    }
    childrenOrAdults {
      display
      code
    }
  }
  notes {
    display
  }
  languages {
    notes
  }
  physicalDescription {
    summaryFull
    numberOfPages
  }
  hostPublication {
    summary
  }
  accessTypes {
    code
  }
  access {
    __typename
    ...ManifestationAccessUrl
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
  shelfmark {
    ...ManifestationShelfmark
  }
  workYear {
    year
  }
  catalogueCodes {
    nationalBibliography
    otherCatalogues
  }
}
fragment SeriesSimple on Series {
  title
  seriesId
  isPopular
  numberInSeries
  readThisFirst
  readThisWhenever
}
fragment WorkSmall on Work {
  workId
  titles {
    full
    original
    titlePlusLanguage
  }
  abstract
  creators {
    display
    __typename
  }
  series {
    ...SeriesSimple
  }
  materialTypes {
    materialTypeGeneral {
      code
    }
    materialTypeSpecific {
      display
    }
  }
  workYear {
    year
  }
  genreAndForm
  manifestations {
    ...ManifestationsSimple
  }
}
fragment WorkMedium on Work {
  ...WorkSmall
  series {
    members(limit: 1000) {
      numberInSeries
      work {
        workId
        titles {
          main
        }
      }
    }
  }
  mainLanguages {
    display
    iso639Set1
  }
  subjects {
    all {
      display
    }
    dbcVerified {
      display
    }
  }
  fictionNonfiction {
    display
    code
  }
  dk5MainEntry {
    display
    code
  }
  relations {
    ...WorkRelations
  }
}
fragment WithLanguages on Manifestation {
  languages {
    main {
      display
      iso639Set1
    }
  }
}
fragment ManifestationMaterialType on MaterialType {
  materialTypeSpecific {
    display
  }
}
fragment ManifestationAccessUrl on AccessUrl {
  origin
  url
  loginRequired
  status
}
fragment ManifestationShelfmark on Shelfmark {
  postfix
  shelfmark
}
fragment WorkRelations on Relations {
  hasReview {
    pid
  }
  hasAdaptation {
    ownerWork {
      workId
      workTypes
      titles {
        main
      }
    }
  }
}`);

export const useGetMaterialQuery = <TData = GetMaterialQuery, TError = unknown>(
  variables: GetMaterialQueryVariables,
  options?: Omit<
    UseQueryOptions<GetMaterialQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseQueryOptions<GetMaterialQuery, TError, TData>["queryKey"];
  }
) => {
  return useQuery<GetMaterialQuery, TError, TData>({
    queryKey: ["getMaterial", variables],
    queryFn: fetcher<GetMaterialQuery, GetMaterialQueryVariables>(
      GetMaterialDocument,
      variables
    ),
    ...options
  });
};

export const GetMaterialGloballyDocument = new TypedDocumentString(`
    query getMaterialGlobally($wid: String!) {
  work(id: $wid) {
    ...WorkMedium
  }
}
    fragment ManifestationsSimple on Manifestations {
  all {
    ...ManifestationsSimpleFields
  }
  latest {
    ...ManifestationsSimpleFields
  }
  bestRepresentation {
    ...ManifestationsSimpleFields
  }
}
fragment ManifestationsSimpleFields on Manifestation {
  pid
  genreAndForm
  source
  subjects {
    all {
      display
    }
  }
  ...WithLanguages
  titles {
    main
    original
  }
  fictionNonfiction {
    display
    code
  }
  materialTypes {
    ...ManifestationMaterialType
  }
  creators {
    display
    __typename
  }
  publisher
  identifiers {
    type
    value
  }
  contributors {
    display
    roles {
      function {
        singular
      }
    }
  }
  contents {
    heading
    type
    raw
    entries {
      title {
        display
      }
      creators {
        persons {
          display
          firstName
          lastName
          attributeToName
        }
        corporations {
          display
          main
        }
      }
      contributors
      playingTime
      sublevel {
        title {
          display
        }
        contributors
        playingTime
        sublevel {
          title {
            display
          }
          contributors
          playingTime
        }
      }
    }
  }
  edition {
    summary
    publicationYear {
      display
    }
  }
  dateFirstEdition {
    display
    year
  }
  audience {
    generalAudience
    ages {
      display
    }
    childrenOrAdults {
      display
      code
    }
  }
  notes {
    display
  }
  languages {
    notes
  }
  physicalDescription {
    summaryFull
    numberOfPages
  }
  hostPublication {
    summary
  }
  accessTypes {
    code
  }
  access {
    __typename
    ...ManifestationAccessUrl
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
  shelfmark {
    ...ManifestationShelfmark
  }
  workYear {
    year
  }
  catalogueCodes {
    nationalBibliography
    otherCatalogues
  }
}
fragment SeriesSimple on Series {
  title
  seriesId
  isPopular
  numberInSeries
  readThisFirst
  readThisWhenever
}
fragment WorkSmall on Work {
  workId
  titles {
    full
    original
    titlePlusLanguage
  }
  abstract
  creators {
    display
    __typename
  }
  series {
    ...SeriesSimple
  }
  materialTypes {
    materialTypeGeneral {
      code
    }
    materialTypeSpecific {
      display
    }
  }
  workYear {
    year
  }
  genreAndForm
  manifestations {
    ...ManifestationsSimple
  }
}
fragment WorkMedium on Work {
  ...WorkSmall
  series {
    members(limit: 1000) {
      numberInSeries
      work {
        workId
        titles {
          main
        }
      }
    }
  }
  mainLanguages {
    display
    iso639Set1
  }
  subjects {
    all {
      display
    }
    dbcVerified {
      display
    }
  }
  fictionNonfiction {
    display
    code
  }
  dk5MainEntry {
    display
    code
  }
  relations {
    ...WorkRelations
  }
}
fragment WithLanguages on Manifestation {
  languages {
    main {
      display
      iso639Set1
    }
  }
}
fragment ManifestationMaterialType on MaterialType {
  materialTypeSpecific {
    display
  }
}
fragment ManifestationAccessUrl on AccessUrl {
  origin
  url
  loginRequired
  status
}
fragment ManifestationShelfmark on Shelfmark {
  postfix
  shelfmark
}
fragment WorkRelations on Relations {
  hasReview {
    pid
  }
  hasAdaptation {
    ownerWork {
      workId
      workTypes
      titles {
        main
      }
    }
  }
}`);

export const useGetMaterialGloballyQuery = <
  TData = GetMaterialGloballyQuery,
  TError = unknown
>(
  variables: GetMaterialGloballyQueryVariables,
  options?: Omit<
    UseQueryOptions<GetMaterialGloballyQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseQueryOptions<
      GetMaterialGloballyQuery,
      TError,
      TData
    >["queryKey"];
  }
) => {
  return useQuery<GetMaterialGloballyQuery, TError, TData>({
    queryKey: ["getMaterialGlobally", variables],
    queryFn: fetcher<
      GetMaterialGloballyQuery,
      GetMaterialGloballyQueryVariables
    >(GetMaterialGloballyDocument, variables),
    ...options
  });
};

export const GetRetrieverDocument = new TypedDocumentString(`
    query getRetriever($id: String!) {
  retriever(id: $id) {
    error
    article {
      headline
      subHeadline
      publishingDate
      sourceName
      fullTextHtml
    }
  }
}
    `);

export const useGetRetrieverQuery = <
  TData = GetRetrieverQuery,
  TError = unknown
>(
  variables: GetRetrieverQueryVariables,
  options?: Omit<
    UseQueryOptions<GetRetrieverQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseQueryOptions<GetRetrieverQuery, TError, TData>["queryKey"];
  }
) => {
  return useQuery<GetRetrieverQuery, TError, TData>({
    queryKey: ["getRetriever", variables],
    queryFn: fetcher<GetRetrieverQuery, GetRetrieverQueryVariables>(
      GetRetrieverDocument,
      variables
    ),
    ...options
  });
};

export const GetReviewManifestationsDocument = new TypedDocumentString(`
    query getReviewManifestations($pid: [String!]!) {
  manifestations(pid: $pid) {
    ...ManifestationReviewFields
  }
}
    fragment ManifestationReviewFields on Manifestation {
  pid
  recordCreationDate
  creators {
    display
  }
  access {
    __typename
    ...ReviewRetrieverService
    ... on DigitalArticleService {
      issn
    }
    ...ReviewAccessUrl
  }
  edition {
    publicationYear {
      display
    }
  }
  hostPublication {
    title
    issue
  }
  creators {
    display
  }
  physicalDescription {
    summaryFull
  }
  dateFirstEdition {
    display
  }
  workYear {
    display
  }
  review {
    rating
    reviewByLibrarians {
      content
      heading
      type
      manifestations {
        pid
        titles {
          main
        }
      }
    }
  }
}
fragment ReviewAccessUrl on AccessUrl {
  url
  origin
}
fragment ReviewRetrieverService on RetrieverService {
  id
}`);

export const useGetReviewManifestationsQuery = <
  TData = GetReviewManifestationsQuery,
  TError = unknown
>(
  variables: GetReviewManifestationsQueryVariables,
  options?: Omit<
    UseQueryOptions<GetReviewManifestationsQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseQueryOptions<
      GetReviewManifestationsQuery,
      TError,
      TData
    >["queryKey"];
  }
) => {
  return useQuery<GetReviewManifestationsQuery, TError, TData>({
    queryKey: ["getReviewManifestations", variables],
    queryFn: fetcher<
      GetReviewManifestationsQuery,
      GetReviewManifestationsQueryVariables
    >(GetReviewManifestationsDocument, variables),
    ...options
  });
};

export const OpenOrderDocument = new TypedDocumentString(`
    mutation openOrder($input: SubmitOrderInput!) {
  submitOrder(input: $input, dryRun: false) {
    status
    message
    orderId
  }
}
    `);

export const useOpenOrderMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    OpenOrderMutation,
    TError,
    OpenOrderMutationVariables,
    TContext
  >
) => {
  return useMutation<
    OpenOrderMutation,
    TError,
    OpenOrderMutationVariables,
    TContext
  >({
    mutationKey: ["openOrder"],
    mutationFn: (variables?: OpenOrderMutationVariables) =>
      fetcher<OpenOrderMutation, OpenOrderMutationVariables>(
        OpenOrderDocument,
        variables
      )(),
    ...options
  });
};

export const RecommendFromFaustDocument = new TypedDocumentString(`
    query recommendFromFaust($faust: String!, $limit: Int!) {
  recommend(faust: $faust, limit: $limit) {
    result {
      work {
        ...WorkSmall
      }
    }
  }
}
    fragment ManifestationsSimple on Manifestations {
  all {
    ...ManifestationsSimpleFields
  }
  latest {
    ...ManifestationsSimpleFields
  }
  bestRepresentation {
    ...ManifestationsSimpleFields
  }
}
fragment ManifestationsSimpleFields on Manifestation {
  pid
  genreAndForm
  source
  subjects {
    all {
      display
    }
  }
  ...WithLanguages
  titles {
    main
    original
  }
  fictionNonfiction {
    display
    code
  }
  materialTypes {
    ...ManifestationMaterialType
  }
  creators {
    display
    __typename
  }
  publisher
  identifiers {
    type
    value
  }
  contributors {
    display
    roles {
      function {
        singular
      }
    }
  }
  contents {
    heading
    type
    raw
    entries {
      title {
        display
      }
      creators {
        persons {
          display
          firstName
          lastName
          attributeToName
        }
        corporations {
          display
          main
        }
      }
      contributors
      playingTime
      sublevel {
        title {
          display
        }
        contributors
        playingTime
        sublevel {
          title {
            display
          }
          contributors
          playingTime
        }
      }
    }
  }
  edition {
    summary
    publicationYear {
      display
    }
  }
  dateFirstEdition {
    display
    year
  }
  audience {
    generalAudience
    ages {
      display
    }
    childrenOrAdults {
      display
      code
    }
  }
  notes {
    display
  }
  languages {
    notes
  }
  physicalDescription {
    summaryFull
    numberOfPages
  }
  hostPublication {
    summary
  }
  accessTypes {
    code
  }
  access {
    __typename
    ...ManifestationAccessUrl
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
  shelfmark {
    ...ManifestationShelfmark
  }
  workYear {
    year
  }
  catalogueCodes {
    nationalBibliography
    otherCatalogues
  }
}
fragment SeriesSimple on Series {
  title
  seriesId
  isPopular
  numberInSeries
  readThisFirst
  readThisWhenever
}
fragment WorkSmall on Work {
  workId
  titles {
    full
    original
    titlePlusLanguage
  }
  abstract
  creators {
    display
    __typename
  }
  series {
    ...SeriesSimple
  }
  materialTypes {
    materialTypeGeneral {
      code
    }
    materialTypeSpecific {
      display
    }
  }
  workYear {
    year
  }
  genreAndForm
  manifestations {
    ...ManifestationsSimple
  }
}
fragment WithLanguages on Manifestation {
  languages {
    main {
      display
      iso639Set1
    }
  }
}
fragment ManifestationMaterialType on MaterialType {
  materialTypeSpecific {
    display
  }
}
fragment ManifestationAccessUrl on AccessUrl {
  origin
  url
  loginRequired
  status
}
fragment ManifestationShelfmark on Shelfmark {
  postfix
  shelfmark
}`);

export const useRecommendFromFaustQuery = <
  TData = RecommendFromFaustQuery,
  TError = unknown
>(
  variables: RecommendFromFaustQueryVariables,
  options?: Omit<
    UseQueryOptions<RecommendFromFaustQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseQueryOptions<
      RecommendFromFaustQuery,
      TError,
      TData
    >["queryKey"];
  }
) => {
  return useQuery<RecommendFromFaustQuery, TError, TData>({
    queryKey: ["recommendFromFaust", variables],
    queryFn: fetcher<RecommendFromFaustQuery, RecommendFromFaustQueryVariables>(
      RecommendFromFaustDocument,
      variables
    ),
    ...options
  });
};

export const SearchFacetDocument = new TypedDocumentString(`
    query searchFacet($q: SearchQueryInput!, $facets: [FacetFieldEnum!]!, $facetLimit: Int!, $filters: SearchFiltersInput, $includeOnlineMaterials: Boolean! = true) {
  search(
    q: $q
    filters: $filters
    includeOnlineMaterials: $includeOnlineMaterials
  ) {
    facets(facets: $facets) {
      ...FacetResultFields
    }
  }
}
    fragment FacetResultFields on FacetResult {
  name
  type
  values(limit: $facetLimit) {
    ...FacetValueFields
  }
}
fragment FacetValueFields on FacetValue {
  key
  term
  score
  traceId
}`);

export const useSearchFacetQuery = <TData = SearchFacetQuery, TError = unknown>(
  variables: SearchFacetQueryVariables,
  options?: Omit<
    UseQueryOptions<SearchFacetQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseQueryOptions<SearchFacetQuery, TError, TData>["queryKey"];
  }
) => {
  return useQuery<SearchFacetQuery, TError, TData>({
    queryKey: ["searchFacet", variables],
    queryFn: fetcher<SearchFacetQuery, SearchFacetQueryVariables>(
      SearchFacetDocument,
      variables
    ),
    ...options
  });
};

export const SearchWithPaginationDocument = new TypedDocumentString(`
    query searchWithPagination($q: SearchQueryInput!, $offset: Int!, $limit: PaginationLimitScalar!, $filters: SearchFiltersInput, $includeOnlineMaterials: Boolean! = true) {
  search(
    q: $q
    filters: $filters
    includeOnlineMaterials: $includeOnlineMaterials
  ) {
    hitcount
    works(offset: $offset, limit: $limit) {
      ...WorkSmall
    }
  }
}
    fragment ManifestationsSimple on Manifestations {
  all {
    ...ManifestationsSimpleFields
  }
  latest {
    ...ManifestationsSimpleFields
  }
  bestRepresentation {
    ...ManifestationsSimpleFields
  }
}
fragment ManifestationsSimpleFields on Manifestation {
  pid
  genreAndForm
  source
  subjects {
    all {
      display
    }
  }
  ...WithLanguages
  titles {
    main
    original
  }
  fictionNonfiction {
    display
    code
  }
  materialTypes {
    ...ManifestationMaterialType
  }
  creators {
    display
    __typename
  }
  publisher
  identifiers {
    type
    value
  }
  contributors {
    display
    roles {
      function {
        singular
      }
    }
  }
  contents {
    heading
    type
    raw
    entries {
      title {
        display
      }
      creators {
        persons {
          display
          firstName
          lastName
          attributeToName
        }
        corporations {
          display
          main
        }
      }
      contributors
      playingTime
      sublevel {
        title {
          display
        }
        contributors
        playingTime
        sublevel {
          title {
            display
          }
          contributors
          playingTime
        }
      }
    }
  }
  edition {
    summary
    publicationYear {
      display
    }
  }
  dateFirstEdition {
    display
    year
  }
  audience {
    generalAudience
    ages {
      display
    }
    childrenOrAdults {
      display
      code
    }
  }
  notes {
    display
  }
  languages {
    notes
  }
  physicalDescription {
    summaryFull
    numberOfPages
  }
  hostPublication {
    summary
  }
  accessTypes {
    code
  }
  access {
    __typename
    ...ManifestationAccessUrl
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
  shelfmark {
    ...ManifestationShelfmark
  }
  workYear {
    year
  }
  catalogueCodes {
    nationalBibliography
    otherCatalogues
  }
}
fragment SeriesSimple on Series {
  title
  seriesId
  isPopular
  numberInSeries
  readThisFirst
  readThisWhenever
}
fragment WorkSmall on Work {
  workId
  titles {
    full
    original
    titlePlusLanguage
  }
  abstract
  creators {
    display
    __typename
  }
  series {
    ...SeriesSimple
  }
  materialTypes {
    materialTypeGeneral {
      code
    }
    materialTypeSpecific {
      display
    }
  }
  workYear {
    year
  }
  genreAndForm
  manifestations {
    ...ManifestationsSimple
  }
}
fragment WithLanguages on Manifestation {
  languages {
    main {
      display
      iso639Set1
    }
  }
}
fragment ManifestationMaterialType on MaterialType {
  materialTypeSpecific {
    display
  }
}
fragment ManifestationAccessUrl on AccessUrl {
  origin
  url
  loginRequired
  status
}
fragment ManifestationShelfmark on Shelfmark {
  postfix
  shelfmark
}`);

export const useSearchWithPaginationQuery = <
  TData = SearchWithPaginationQuery,
  TError = unknown
>(
  variables: SearchWithPaginationQueryVariables,
  options?: Omit<
    UseQueryOptions<SearchWithPaginationQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseQueryOptions<
      SearchWithPaginationQuery,
      TError,
      TData
    >["queryKey"];
  }
) => {
  return useQuery<SearchWithPaginationQuery, TError, TData>({
    queryKey: ["searchWithPagination", variables],
    queryFn: fetcher<
      SearchWithPaginationQuery,
      SearchWithPaginationQueryVariables
    >(SearchWithPaginationDocument, variables),
    ...options
  });
};

export const ComplexSearchWithPaginationWorkAccessDocument =
  new TypedDocumentString(`
    query complexSearchWithPaginationWorkAccess($cql: String!, $offset: Int!, $limit: PaginationLimitScalar!, $filters: ComplexSearchFiltersInput!) {
  complexSearch(cql: $cql, filters: $filters) {
    hitcount
    works(offset: $offset, limit: $limit) {
      ...WorkAccess
    }
  }
}
    fragment ManifestationsAccess on Manifestations {
  all {
    pid
    identifiers {
      type
      value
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
}
fragment WorkAccess on Work {
  workId
  manifestations {
    ...ManifestationsAccess
  }
}`);

export const useComplexSearchWithPaginationWorkAccessQuery = <
  TData = ComplexSearchWithPaginationWorkAccessQuery,
  TError = unknown
>(
  variables: ComplexSearchWithPaginationWorkAccessQueryVariables,
  options?: Omit<
    UseQueryOptions<ComplexSearchWithPaginationWorkAccessQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseQueryOptions<
      ComplexSearchWithPaginationWorkAccessQuery,
      TError,
      TData
    >["queryKey"];
  }
) => {
  return useQuery<ComplexSearchWithPaginationWorkAccessQuery, TError, TData>({
    queryKey: ["complexSearchWithPaginationWorkAccess", variables],
    queryFn: fetcher<
      ComplexSearchWithPaginationWorkAccessQuery,
      ComplexSearchWithPaginationWorkAccessQueryVariables
    >(ComplexSearchWithPaginationWorkAccessDocument, variables),
    ...options
  });
};

export const ComplexSearchWithPaginationDocument = new TypedDocumentString(`
    query complexSearchWithPagination($cql: String!, $offset: Int!, $limit: PaginationLimitScalar!, $filters: ComplexSearchFiltersInput!, $sort: [SortInput!]) {
  complexSearch(cql: $cql, filters: $filters) {
    hitcount
    works(offset: $offset, limit: $limit, sort: $sort) {
      ...WorkSmall
    }
  }
}
    fragment ManifestationsSimple on Manifestations {
  all {
    ...ManifestationsSimpleFields
  }
  latest {
    ...ManifestationsSimpleFields
  }
  bestRepresentation {
    ...ManifestationsSimpleFields
  }
}
fragment ManifestationsSimpleFields on Manifestation {
  pid
  genreAndForm
  source
  subjects {
    all {
      display
    }
  }
  ...WithLanguages
  titles {
    main
    original
  }
  fictionNonfiction {
    display
    code
  }
  materialTypes {
    ...ManifestationMaterialType
  }
  creators {
    display
    __typename
  }
  publisher
  identifiers {
    type
    value
  }
  contributors {
    display
    roles {
      function {
        singular
      }
    }
  }
  contents {
    heading
    type
    raw
    entries {
      title {
        display
      }
      creators {
        persons {
          display
          firstName
          lastName
          attributeToName
        }
        corporations {
          display
          main
        }
      }
      contributors
      playingTime
      sublevel {
        title {
          display
        }
        contributors
        playingTime
        sublevel {
          title {
            display
          }
          contributors
          playingTime
        }
      }
    }
  }
  edition {
    summary
    publicationYear {
      display
    }
  }
  dateFirstEdition {
    display
    year
  }
  audience {
    generalAudience
    ages {
      display
    }
    childrenOrAdults {
      display
      code
    }
  }
  notes {
    display
  }
  languages {
    notes
  }
  physicalDescription {
    summaryFull
    numberOfPages
  }
  hostPublication {
    summary
  }
  accessTypes {
    code
  }
  access {
    __typename
    ...ManifestationAccessUrl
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
  shelfmark {
    ...ManifestationShelfmark
  }
  workYear {
    year
  }
  catalogueCodes {
    nationalBibliography
    otherCatalogues
  }
}
fragment SeriesSimple on Series {
  title
  seriesId
  isPopular
  numberInSeries
  readThisFirst
  readThisWhenever
}
fragment WorkSmall on Work {
  workId
  titles {
    full
    original
    titlePlusLanguage
  }
  abstract
  creators {
    display
    __typename
  }
  series {
    ...SeriesSimple
  }
  materialTypes {
    materialTypeGeneral {
      code
    }
    materialTypeSpecific {
      display
    }
  }
  workYear {
    year
  }
  genreAndForm
  manifestations {
    ...ManifestationsSimple
  }
}
fragment WithLanguages on Manifestation {
  languages {
    main {
      display
      iso639Set1
    }
  }
}
fragment ManifestationMaterialType on MaterialType {
  materialTypeSpecific {
    display
  }
}
fragment ManifestationAccessUrl on AccessUrl {
  origin
  url
  loginRequired
  status
}
fragment ManifestationShelfmark on Shelfmark {
  postfix
  shelfmark
}`);

export const useComplexSearchWithPaginationQuery = <
  TData = ComplexSearchWithPaginationQuery,
  TError = unknown
>(
  variables: ComplexSearchWithPaginationQueryVariables,
  options?: Omit<
    UseQueryOptions<ComplexSearchWithPaginationQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseQueryOptions<
      ComplexSearchWithPaginationQuery,
      TError,
      TData
    >["queryKey"];
  }
) => {
  return useQuery<ComplexSearchWithPaginationQuery, TError, TData>({
    queryKey: ["complexSearchWithPagination", variables],
    queryFn: fetcher<
      ComplexSearchWithPaginationQuery,
      ComplexSearchWithPaginationQueryVariables
    >(ComplexSearchWithPaginationDocument, variables),
    ...options
  });
};

export const GetRelatedWorksDocument = new TypedDocumentString(`
    query getRelatedWorks($cql: String!, $offset: Int!, $limit: PaginationLimitScalar!, $filters: ComplexSearchFiltersInput!, $sort: [SortInput!]) {
  complexSearch(cql: $cql, filters: $filters) {
    works(offset: $offset, limit: $limit, sort: $sort) {
      workId
      workTypes
      titles {
        full
      }
      series {
        seriesId
        title
        numberInSeries
        readThisFirst
      }
      manifestations {
        bestRepresentation {
          cover {
            large {
              url
            }
          }
        }
      }
    }
  }
}
    `);

export const useGetRelatedWorksQuery = <
  TData = GetRelatedWorksQuery,
  TError = unknown
>(
  variables: GetRelatedWorksQueryVariables,
  options?: Omit<
    UseQueryOptions<GetRelatedWorksQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseQueryOptions<GetRelatedWorksQuery, TError, TData>["queryKey"];
  }
) => {
  return useQuery<GetRelatedWorksQuery, TError, TData>({
    queryKey: ["getRelatedWorks", variables],
    queryFn: fetcher<GetRelatedWorksQuery, GetRelatedWorksQueryVariables>(
      GetRelatedWorksDocument,
      variables
    ),
    ...options
  });
};

export const GetSeriesDocument = new TypedDocumentString(`
    query getSeries($seriesId: String!, $limit: Int!, $offset: Int!) {
  series(seriesId: $seriesId) {
    title
    description
    mainLanguages
    hitcount
    members(limit: $limit, offset: $offset) {
      numberInSeries
      readThisFirst
      work {
        ...WorkSmall
        manifestations {
          bestRepresentation {
            cover {
              origin
            }
          }
        }
      }
    }
  }
}
    fragment ManifestationsSimple on Manifestations {
  all {
    ...ManifestationsSimpleFields
  }
  latest {
    ...ManifestationsSimpleFields
  }
  bestRepresentation {
    ...ManifestationsSimpleFields
  }
}
fragment ManifestationsSimpleFields on Manifestation {
  pid
  genreAndForm
  source
  subjects {
    all {
      display
    }
  }
  ...WithLanguages
  titles {
    main
    original
  }
  fictionNonfiction {
    display
    code
  }
  materialTypes {
    ...ManifestationMaterialType
  }
  creators {
    display
    __typename
  }
  publisher
  identifiers {
    type
    value
  }
  contributors {
    display
    roles {
      function {
        singular
      }
    }
  }
  contents {
    heading
    type
    raw
    entries {
      title {
        display
      }
      creators {
        persons {
          display
          firstName
          lastName
          attributeToName
        }
        corporations {
          display
          main
        }
      }
      contributors
      playingTime
      sublevel {
        title {
          display
        }
        contributors
        playingTime
        sublevel {
          title {
            display
          }
          contributors
          playingTime
        }
      }
    }
  }
  edition {
    summary
    publicationYear {
      display
    }
  }
  dateFirstEdition {
    display
    year
  }
  audience {
    generalAudience
    ages {
      display
    }
    childrenOrAdults {
      display
      code
    }
  }
  notes {
    display
  }
  languages {
    notes
  }
  physicalDescription {
    summaryFull
    numberOfPages
  }
  hostPublication {
    summary
  }
  accessTypes {
    code
  }
  access {
    __typename
    ...ManifestationAccessUrl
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
  shelfmark {
    ...ManifestationShelfmark
  }
  workYear {
    year
  }
  catalogueCodes {
    nationalBibliography
    otherCatalogues
  }
}
fragment SeriesSimple on Series {
  title
  seriesId
  isPopular
  numberInSeries
  readThisFirst
  readThisWhenever
}
fragment WorkSmall on Work {
  workId
  titles {
    full
    original
    titlePlusLanguage
  }
  abstract
  creators {
    display
    __typename
  }
  series {
    ...SeriesSimple
  }
  materialTypes {
    materialTypeGeneral {
      code
    }
    materialTypeSpecific {
      display
    }
  }
  workYear {
    year
  }
  genreAndForm
  manifestations {
    ...ManifestationsSimple
  }
}
fragment WithLanguages on Manifestation {
  languages {
    main {
      display
      iso639Set1
    }
  }
}
fragment ManifestationMaterialType on MaterialType {
  materialTypeSpecific {
    display
  }
}
fragment ManifestationAccessUrl on AccessUrl {
  origin
  url
  loginRequired
  status
}
fragment ManifestationShelfmark on Shelfmark {
  postfix
  shelfmark
}`);

export const useGetSeriesQuery = <TData = GetSeriesQuery, TError = unknown>(
  variables: GetSeriesQueryVariables,
  options?: Omit<UseQueryOptions<GetSeriesQuery, TError, TData>, "queryKey"> & {
    queryKey?: UseQueryOptions<GetSeriesQuery, TError, TData>["queryKey"];
  }
) => {
  return useQuery<GetSeriesQuery, TError, TData>({
    queryKey: ["getSeries", variables],
    queryFn: fetcher<GetSeriesQuery, GetSeriesQueryVariables>(
      GetSeriesDocument,
      variables
    ),
    ...options
  });
};

export const SuggestionsFromQueryStringDocument = new TypedDocumentString(`
    query suggestionsFromQueryString($q: String!, $branchId: String) {
  localSuggest(q: $q, branchId: $branchId) {
    result {
      type
      term
      work {
        workId
        titles {
          main
        }
        creators {
          display
        }
        manifestations {
          all {
            pid
          }
          bestRepresentation {
            pid
            ...WithLanguages
          }
        }
      }
    }
  }
}
    fragment WithLanguages on Manifestation {
  languages {
    main {
      display
      iso639Set1
    }
  }
}`);

export const useSuggestionsFromQueryStringQuery = <
  TData = SuggestionsFromQueryStringQuery,
  TError = unknown
>(
  variables: SuggestionsFromQueryStringQueryVariables,
  options?: Omit<
    UseQueryOptions<SuggestionsFromQueryStringQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseQueryOptions<
      SuggestionsFromQueryStringQuery,
      TError,
      TData
    >["queryKey"];
  }
) => {
  return useQuery<SuggestionsFromQueryStringQuery, TError, TData>({
    queryKey: ["suggestionsFromQueryString", variables],
    queryFn: fetcher<
      SuggestionsFromQueryStringQuery,
      SuggestionsFromQueryStringQueryVariables
    >(SuggestionsFromQueryStringDocument, variables),
    ...options
  });
};

export const GetCoversByPidsDocument = new TypedDocumentString(`
    query GetCoversByPids($pids: [String!]!) {
  manifestations(pid: $pids) {
    ...ManifestationCover
  }
}
    fragment ManifestationCover on Manifestation {
  pid
  cover {
    ...CoverImages
  }
}
fragment CoverImages on Cover {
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
}`);

export const useGetCoversByPidsQuery = <
  TData = GetCoversByPidsQuery,
  TError = unknown
>(
  variables: GetCoversByPidsQueryVariables,
  options?: Omit<
    UseQueryOptions<GetCoversByPidsQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseQueryOptions<GetCoversByPidsQuery, TError, TData>["queryKey"];
  }
) => {
  return useQuery<GetCoversByPidsQuery, TError, TData>({
    queryKey: ["GetCoversByPids", variables],
    queryFn: fetcher<GetCoversByPidsQuery, GetCoversByPidsQueryVariables>(
      GetCoversByPidsDocument,
      variables
    ),
    ...options
  });
};

export const GetBestRepresentationPidByIsbnDocument = new TypedDocumentString(`
    query GetBestRepresentationPidByIsbn($cql: String!, $offset: Int!, $limit: PaginationLimitScalar!, $filters: ComplexSearchFiltersInput!) {
  complexSearch(cql: $cql, filters: $filters) {
    works(offset: $offset, limit: $limit) {
      workId
      manifestations {
        bestRepresentation {
          pid
        }
      }
    }
  }
}
    `);

export const useGetBestRepresentationPidByIsbnQuery = <
  TData = GetBestRepresentationPidByIsbnQuery,
  TError = unknown
>(
  variables: GetBestRepresentationPidByIsbnQueryVariables,
  options?: Omit<
    UseQueryOptions<GetBestRepresentationPidByIsbnQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseQueryOptions<
      GetBestRepresentationPidByIsbnQuery,
      TError,
      TData
    >["queryKey"];
  }
) => {
  return useQuery<GetBestRepresentationPidByIsbnQuery, TError, TData>({
    queryKey: ["GetBestRepresentationPidByIsbn", variables],
    queryFn: fetcher<
      GetBestRepresentationPidByIsbnQuery,
      GetBestRepresentationPidByIsbnQueryVariables
    >(GetBestRepresentationPidByIsbnDocument, variables),
    ...options
  });
};

export const WorkRecommendationsDocument = new TypedDocumentString(`
    query WorkRecommendations($pid: String!, $limit: Int!) {
  recommend(pid: $pid, limit: $limit) {
    result {
      work {
        workId
        titles {
          main
        }
        creators {
          display
        }
      }
    }
  }
}
    `);

export const useWorkRecommendationsQuery = <
  TData = WorkRecommendationsQuery,
  TError = unknown
>(
  variables: WorkRecommendationsQueryVariables,
  options?: Omit<
    UseQueryOptions<WorkRecommendationsQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseQueryOptions<
      WorkRecommendationsQuery,
      TError,
      TData
    >["queryKey"];
  }
) => {
  return useQuery<WorkRecommendationsQuery, TError, TData>({
    queryKey: ["WorkRecommendations", variables],
    queryFn: fetcher<
      WorkRecommendationsQuery,
      WorkRecommendationsQueryVariables
    >(WorkRecommendationsDocument, variables),
    ...options
  });
};

export const PlaceCopyDocument = new TypedDocumentString(`
    mutation placeCopy($input: CopyRequestInput!) {
  elba {
    placeCopyRequest(input: $input) {
      status
    }
  }
}
    `);

export const usePlaceCopyMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    PlaceCopyMutation,
    TError,
    PlaceCopyMutationVariables,
    TContext
  >
) => {
  return useMutation<
    PlaceCopyMutation,
    TError,
    PlaceCopyMutationVariables,
    TContext
  >({
    mutationKey: ["placeCopy"],
    mutationFn: (variables?: PlaceCopyMutationVariables) =>
      fetcher<PlaceCopyMutation, PlaceCopyMutationVariables>(
        PlaceCopyDocument,
        variables
      )(),
    ...options
  });
};

export const GetDigitalReservationRecommendationsDocument =
  new TypedDocumentString(`
    query getDigitalReservationRecommendations($id: String!, $pid: String!, $limit: Int!) {
  recommend(id: $id, pid: $pid, limit: $limit) {
    result {
      work {
        workId
        manifestations {
          all {
            materialTypes {
              materialTypeSpecific {
                display
              }
            }
          }
        }
      }
    }
  }
}
    `);

export const useGetDigitalReservationRecommendationsQuery = <
  TData = GetDigitalReservationRecommendationsQuery,
  TError = unknown
>(
  variables: GetDigitalReservationRecommendationsQueryVariables,
  options?: Omit<
    UseQueryOptions<GetDigitalReservationRecommendationsQuery, TError, TData>,
    "queryKey"
  > & {
    queryKey?: UseQueryOptions<
      GetDigitalReservationRecommendationsQuery,
      TError,
      TData
    >["queryKey"];
  }
) => {
  return useQuery<GetDigitalReservationRecommendationsQuery, TError, TData>({
    queryKey: ["getDigitalReservationRecommendations", variables],
    queryFn: fetcher<
      GetDigitalReservationRecommendationsQuery,
      GetDigitalReservationRecommendationsQueryVariables
    >(GetDigitalReservationRecommendationsDocument, variables),
    ...options
  });
};

export const operationNames = {
  Query: {
    complexFacetSearch: "complexFacetSearch",
    complexSuggest: "complexSuggest",
    getDashboardBlueRecommendations: "getDashboardBlueRecommendations",
    getDashboardRecommendationSource: "getDashboardRecommendationSource",
    getDashboardRecommendationSourceByIsbn:
      "getDashboardRecommendationSourceByIsbn",
    getDashboardRecommendations: "getDashboardRecommendations",
    getSmallWork: "getSmallWork",
    getManifestationViaMaterialByFaust: "getManifestationViaMaterialByFaust",
    getManifestationViaBestRepresentationByFaust:
      "getManifestationViaBestRepresentationByFaust",
    getMaterial: "getMaterial",
    getMaterialGlobally: "getMaterialGlobally",
    getRetriever: "getRetriever",
    getReviewManifestations: "getReviewManifestations",
    recommendFromFaust: "recommendFromFaust",
    searchFacet: "searchFacet",
    searchWithPagination: "searchWithPagination",
    complexSearchWithPaginationWorkAccess:
      "complexSearchWithPaginationWorkAccess",
    complexSearchWithPagination: "complexSearchWithPagination",
    getRelatedWorks: "getRelatedWorks",
    getSeries: "getSeries",
    suggestionsFromQueryString: "suggestionsFromQueryString",
    GetCoversByPids: "GetCoversByPids",
    GetBestRepresentationPidByIsbn: "GetBestRepresentationPidByIsbn",
    WorkRecommendations: "WorkRecommendations",
    getDigitalReservationRecommendations: "getDigitalReservationRecommendations"
  },
  Mutation: {
    openOrder: "openOrder",
    placeCopy: "placeCopy"
  },
  Fragment: {
    ComplexSearchFacetValueFields: "ComplexSearchFacetValueFields",
    DashboardBlueRecommendationWork: "DashboardBlueRecommendationWork",
    DashboardRecommendationWork: "DashboardRecommendationWork",
    ManifestationBasicDetails: "ManifestationBasicDetails",
    FacetResultFields: "FacetResultFields",
    FacetValueFields: "FacetValueFields",
    ManifestationCover: "ManifestationCover",
    CoverImages: "CoverImages",
    ManifestationsSimple: "ManifestationsSimple",
    ManifestationsAccess: "ManifestationsAccess",
    ManifestationsSimpleFields: "ManifestationsSimpleFields",
    ManifestationReviewFields: "ManifestationReviewFields",
    SeriesSimple: "SeriesSimple",
    WorkAccess: "WorkAccess",
    WorkSmall: "WorkSmall",
    WorkMedium: "WorkMedium",
    WithLanguages: "WithLanguages",
    ReviewAccessUrl: "ReviewAccessUrl",
    ReviewRetrieverService: "ReviewRetrieverService",
    ManifestationMaterialType: "ManifestationMaterialType",
    ManifestationAccessUrl: "ManifestationAccessUrl",
    ManifestationShelfmark: "ManifestationShelfmark",
    WorkRelations: "WorkRelations"
  }
};
