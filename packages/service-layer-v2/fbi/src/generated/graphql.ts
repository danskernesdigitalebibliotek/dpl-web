/* eslint-disable */
import type { DocumentTypeDecoration } from "@graphql-typed-document-node/core"

/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] }
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> =
  T | { [P in keyof T]?: P extends " $fragmentName" | "__typename" ? T[P] : never }
export type AccessTypeCodeEnum = "ONLINE" | "PHYSICAL" | "UNKNOWN"

export type ChildOrAdultCodeEnum = "FOR_ADULTS" | "FOR_CHILDREN"

export type ContentsEntityEnum =
  "ARTICLES" | "CHAPTERS" | "FICTION" | "MUSIC_TRACKS" | "NOT_SPECIFIED" | "SHEET_MUSIC"

export type CopyRequestInput = {
  authorOfComponent?: string | null | undefined
  issueOfComponent?: string | null | undefined
  openURL?: string | null | undefined
  pagesOfComponent?: string | null | undefined
  pickUpAgencySubdivision?: string | null | undefined
  /** The pid of an article or periodica */
  pid: string
  publicationDateOfComponent?: string | null | undefined
  publicationTitle?: string | null | undefined
  publicationYearOfComponent?: string | null | undefined
  titleOfComponent?: string | null | undefined
  userInterestDate?: string | null | undefined
  userMail?: string | null | undefined
  userName?: string | null | undefined
  volumeOfComponent?: string | null | undefined
}

export type CopyRequestStatusEnum =
  | "BORCHK_USER_BLOCKED_BY_AGENCY"
  | "BORCHK_USER_NOT_VERIFIED"
  | "BORCHK_USER_NO_LONGER_EXIST_ON_AGENCY"
  | "ERROR_AGENCY_NOT_SUBSCRIBED"
  | "ERROR_INVALID_PICKUP_BRANCH"
  | "ERROR_MISSING_CLIENT_CONFIGURATION"
  | "ERROR_MISSING_MUNICIPALITYAGENCYID"
  | "ERROR_MUNICIPALITYAGENCYID_NOT_FOUND"
  | "ERROR_PID_NOT_RESERVABLE"
  | "ERROR_UNAUTHENTICATED_USER"
  | "INTERNAL_ERROR"
  | "OK"
  | "UNKNOWN_USER"

export type FictionNonfictionCodeEnum = "FICTION" | "NONFICTION" | "NOT_SPECIFIED"

export type GeneralMaterialTypeCodeEnum =
  | "ARTICLES"
  | "AUDIO_BOOKS"
  | "BOARD_GAMES"
  | "BOOKS"
  | "COMICS"
  | "COMPUTER_GAMES"
  | "EBOOKS"
  | "FILMS"
  | "IMAGE_MATERIALS"
  | "MUSIC"
  | "NEWSPAPER_JOURNALS"
  | "OTHER"
  | "PODCASTS"
  | "SHEET_MUSIC"
  | "TV_SERIES"

export type IdentifierTypeEnum =
  | "BARCODE"
  | "DOI"
  | "ISBN"
  | "ISMN"
  | "ISSN"
  | "MOVIE"
  | "MUSIC"
  | "NOT_SPECIFIED"
  | "ORDER_NUMBER"
  | "PUBLIZON"
  | "UPC"
  | "URI"

export type LinkStatusEnum = "BROKEN" | "GONE" | "INVALID" | "OK"

export type OrderTypeEnum =
  "ESTIMATE" | "HOLD" | "LOAN" | "NON_RETURNABLE_COPY" | "NORMAL" | "STACK_RETRIEVAL"

/** Error codes returned when an article cannot be fetched or the user is not allowed to access it. */
export type RetrieverErrorEnum =
  | "ARTICLE_NOT_FOUND"
  | "BORROWERCHECK_NOT_ALLOWED"
  | "BORROWER_NOT_FOUND"
  | "BORROWER_NOT_IN_MUNICIPALITY"
  | "BORROWER_NOT_LOGGED_IN"
  | "INTERNAL_SERVER_ERROR"
  | "LIBRARY_NOT_FOUND"
  | "NO_AGENCYID"
  | "SERVICE_NOT_LICENSED"
  | "SERVICE_UNAVAILABLE"

export type ReviewElementTypeEnum =
  | "ABSTRACT"
  | "ACQUISITION_RECOMMENDATIONS"
  | "AUDIENCE"
  | "CONCLUSION"
  | "DESCRIPTION"
  | "EVALUATION"
  | "SIMILAR_MATERIALS"

export type SubmitOrderInput = {
  author?: string | null | undefined
  authorOfComponent?: string | null | undefined
  exactEdition?: boolean | null | undefined
  /** expires is required to be iso 8601 dateTime eg. "2024-03-15T12:24:32Z" */
  expires?: string | null | undefined
  key?: string | null | undefined
  orderType?: OrderTypeEnum | null | undefined
  pagination?: string | null | undefined
  pickUpBranch: string
  pids: Array<string>
  publicationDate?: string | null | undefined
  publicationDateOfComponent?: string | null | undefined
  title?: string | null | undefined
  titleOfComponent?: string | null | undefined
  userParameters: SubmitOrderUserParametersInput
  volume?: string | null | undefined
}

export type SubmitOrderStatusEnum =
  /** Authentication error */
  | "AUTHENTICATION_ERROR"
  /** Borchk: User is blocked by agency */
  | "BORCHK_USER_BLOCKED_BY_AGENCY"
  /** Borchk: User could not be verified */
  | "BORCHK_USER_NOT_VERIFIED"
  /** Borchk: User is no longer loaner at the provided pickupbranch */
  | "BORCHK_USER_NO_LONGER_EXIST_ON_AGENCY"
  /** Pincode was not found in arguments */
  | "ERROR_MISSING_PINCODE"
  /** Order does not validate */
  | "INVALID_ORDER"
  /** Item not available at pickupAgency, item localised for ILL */
  | "NOT_OWNED_ILL_LOC"
  /** Item not available at pickupAgency, item not localised for ILL */
  | "NOT_OWNED_NO_ILL_LOC"
  /** Item not available at pickupAgency, ILL of mediumType not accepted */
  | "NOT_OWNED_WRONG_ILL_MEDIUMTYPE"
  /** ServiceRequester is obligatory */
  | "NO_SERVICEREQUESTER"
  /** Error sending order to ORS */
  | "ORS_ERROR"
  /** Item available at pickupAgency, order accepted */
  | "OWNED_ACCEPTED"
  /** Item available at pickupAgency, item may be ordered through the library's catalogue */
  | "OWNED_OWN_CATALOGUE"
  /** Item available at pickupAgency, order of mediumType not accepted */
  | "OWNED_WRONG_MEDIUMTYPE"
  /** Service unavailable */
  | "SERVICE_UNAVAILABLE"
  /** Unknown error occured, status is unknown */
  | "UNKNOWN_ERROR"
  /** PickupAgency not found */
  | "UNKNOWN_PICKUPAGENCY"
  /** User not found */
  | "UNKNOWN_USER"

export type SubmitOrderUserParametersInput = {
  barcode?: string | null | undefined
  cardno?: string | null | undefined
  cpr?: string | null | undefined
  customId?: string | null | undefined
  pincode?: string | null | undefined
  userAddress?: string | null | undefined
  userDateOfBirth?: string | null | undefined
  userId?: string | null | undefined
  userMail?: string | null | undefined
  userName?: string | null | undefined
  userTelephone?: string | null | undefined
}

export type WorkTypeEnum =
  | "ANALYSIS"
  | "ARTICLE"
  | "BOOKDESCRIPTION"
  | "GAME"
  | "LITERATURE"
  | "MAP"
  | "MOVIE"
  | "MUSIC"
  | "OTHER"
  | "PERIODICA"
  | "PORTRAIT"
  | "REVIEW"
  | "SHEETMUSIC"
  | "TRACK"

export type GetCoversByPidsQueryVariables = Exact<{
  pids: Array<string> | string
}>

export type GetCoversByPidsQuery = {
  manifestations: Array<{
    pid: string
    cover: {
      xSmall: { url: string | null } | null
      small: { url: string | null } | null
      medium: { url: string | null } | null
      large: { url: string | null } | null
    }
  } | null>
}

export type FbiCoverFragment = {
  pid: string
  cover: {
    xSmall: { url: string | null } | null
    small: { url: string | null } | null
    medium: { url: string | null } | null
    large: { url: string | null } | null
  }
}

export type WorkRecommendationsQueryVariables = Exact<{
  pid: string
  limit: number
}>

export type WorkRecommendationsQuery = {
  recommend: { result: Array<{ work: { workId: string } }> }
}

export type CatalogueDetailsByIsbnQueryVariables = Exact<{
  cql: string
  limit: unknown
}>

export type CatalogueDetailsByIsbnQuery = {
  complexSearch: {
    errorMessage: string | null
    works: Array<{
      titles: { full: Array<string> }
      creators: Array<{ display: string } | { display: string }>
      manifestations: {
        all: Array<{ identifiers: Array<{ type: IdentifierTypeEnum; value: string }> }>
      }
    }>
  }
}

export type FbiCatalogueWorkFragment = {
  titles: { full: Array<string> }
  creators: Array<{ display: string } | { display: string }>
  manifestations: {
    all: Array<{ identifiers: Array<{ type: IdentifierTypeEnum; value: string }> }>
  }
}

export type ComplexSearchWithPaginationQueryVariables = Exact<{
  cql: string
  offset: number
  limit: unknown
}>

export type ComplexSearchWithPaginationQuery = {
  complexSearch: { errorMessage: string | null; works: Array<{ workId: string }> }
}

export type GetRetrieverQueryVariables = Exact<{
  id: string
}>

export type GetRetrieverQuery = {
  retriever: {
    error: RetrieverErrorEnum | null
    article: {
      headline: string | null
      subHeadline: string | null
      publishingDate: string | null
      sourceName: string | null
      fullTextHtml: string | null
    } | null
  }
}

export type FbiRetrieverArticleFragment = {
  error: RetrieverErrorEnum | null
  article: {
    headline: string | null
    subHeadline: string | null
    publishingDate: string | null
    sourceName: string | null
    fullTextHtml: string | null
  } | null
}

export type GetReviewManifestationsQueryVariables = Exact<{
  pid: Array<string> | string
}>

export type GetReviewManifestationsQuery = {
  manifestations: Array<{
    pid: string
    recordCreationDate: string
    creators: Array<{ display: string } | { display: string }>
    access: Array<
      | { __typename: "AccessUrl"; url: string; origin: string }
      | { __typename: "DigitalArticleService" }
      | { __typename: "Ereol" }
      | { __typename: "InfomediaService" }
      | { __typename: "InterLibraryLoan" }
      | { __typename: "Publizon" }
      | { __typename: "RetrieverService"; id: string }
    >
    edition: { publicationYear: { display: string } | null } | null
    hostPublication: { title: string } | null
    dateFirstEdition: { display: string } | null
    workYear: { display: string } | null
    review: {
      rating: string | null
      reviewByLibrarians: Array<{
        content: string | null
        heading: string | null
        type: ReviewElementTypeEnum | null
        manifestations: Array<{ pid: string; titles: { main: Array<string> } } | null> | null
      } | null> | null
    } | null
  } | null>
}

export type FbiReviewFragment = {
  pid: string
  recordCreationDate: string
  creators: Array<{ display: string } | { display: string }>
  access: Array<
    | { __typename: "AccessUrl"; url: string; origin: string }
    | { __typename: "DigitalArticleService" }
    | { __typename: "Ereol" }
    | { __typename: "InfomediaService" }
    | { __typename: "InterLibraryLoan" }
    | { __typename: "Publizon" }
    | { __typename: "RetrieverService"; id: string }
  >
  edition: { publicationYear: { display: string } | null } | null
  hostPublication: { title: string } | null
  dateFirstEdition: { display: string } | null
  workYear: { display: string } | null
  review: {
    rating: string | null
    reviewByLibrarians: Array<{
      content: string | null
      heading: string | null
      type: ReviewElementTypeEnum | null
      manifestations: Array<{ pid: string; titles: { main: Array<string> } } | null> | null
    } | null> | null
  } | null
}

export type OpenOrderMutationVariables = Exact<{
  input: SubmitOrderInput
}>

export type OpenOrderMutation = { submitOrder: { status: SubmitOrderStatusEnum } | null }

export type PlaceCopyMutationVariables = Exact<{
  input: CopyRequestInput
}>

export type PlaceCopyMutation = { elba: { placeCopyRequest: { status: CopyRequestStatusEnum } } }

export type WorkByIdQueryVariables = Exact<{
  wid: string
}>

export type WorkByIdQuery = {
  work: {
    workId: string
    abstract: Array<string> | null
    genreAndForm: Array<string>
    titles: {
      full: Array<string>
      original: Array<string> | null
      titlePlusLanguage: string | null
    }
    creators: Array<{ display: string } | { display: string }>
    materialTypes: Array<{ materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum } }>
    workYear: { year: number | null } | null
    series: Array<{
      seriesId: string | null
      title: string
      numberInSeries: string | null
      isPopular: boolean | null
      readThisFirst: boolean | null
      readThisWhenever: boolean | null
      members: Array<{
        numberInSeries: string | null
        work: { workId: string; titles: { main: Array<string> } }
      }>
    }>
    mainLanguages: Array<{ display: string; iso639Set1: string }>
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
      >
      dbcVerified: Array<
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
        | { display: string }
      >
    }
    fictionNonfiction: { display: string; code: FictionNonfictionCodeEnum } | null
    dk5MainEntry: { display: string; code: string } | null
    relations: {
      hasReview: Array<{ pid: string }>
      hasAdaptation: Array<{
        ownerWork: {
          workId: string
          workTypes: Array<WorkTypeEnum>
          titles: { main: Array<string> }
        }
      }>
    }
    manifestations: {
      all: Array<{
        pid: string
        publisher: Array<string>
        genreAndForm: Array<string>
        source: Array<string>
        titles: { main: Array<string>; original: Array<string> | null }
        creators: Array<{ display: string } | { display: string }>
        contributors: Array<
          | { display: string; roles: Array<{ function: { singular: string } }> }
          | { display: string; roles: Array<{ function: { singular: string } }> }
        >
        materialTypes: Array<{ materialTypeSpecific: { display: string } }>
        accessTypes: Array<{ code: AccessTypeCodeEnum }>
        access: Array<
          | {
              __typename: "AccessUrl"
              origin: string
              url: string
              loginRequired: boolean
              status: LinkStatusEnum
            }
          | { __typename: "DigitalArticleService"; issn: string }
          | { __typename: "Ereol"; origin: string; url: string; canAlwaysBeLoaned: boolean }
          | { __typename: "InfomediaService" }
          | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
          | { __typename: "Publizon" }
          | { __typename: "RetrieverService"; id: string }
        >
        identifiers: Array<{ type: IdentifierTypeEnum; value: string }>
        languages: {
          notes: Array<string> | null
          main: Array<{ display: string; iso639Set1: string }> | null
        } | null
        edition: {
          summary: string
          publicationYear: { display: string; year: number | null } | null
        } | null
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
          >
        }
        fictionNonfiction: { code: FictionNonfictionCodeEnum } | null
        notes: Array<{ display: Array<string> }>
        physicalDescription: { summaryFull: string | null; numberOfPages: number | null } | null
        audience: {
          generalAudience: Array<string>
          ages: Array<{ display: string }>
          childrenOrAdults: Array<{ display: string; code: ChildOrAdultCodeEnum }>
        } | null
        hostPublication: { summary: string } | null
        shelfmark: { postfix: string | null; shelfmark: string } | null
        catalogueCodes: { otherCatalogues: Array<string> }
        contents: Array<{
          heading: string
          type: ContentsEntityEnum
          raw: string | null
          entries: Array<{
            contributors: Array<string> | null
            playingTime: string | null
            title: { display: string }
            creators: {
              persons: Array<{ display: string }> | null
              corporations: Array<{ display: string }> | null
            } | null
            sublevel: Array<{
              contributors: Array<string> | null
              playingTime: string | null
              title: { display: string }
              sublevel: Array<{
                contributors: Array<string> | null
                playingTime: string | null
                title: { display: string }
              }> | null
            }> | null
          }> | null
        }> | null
      }>
      latest: { pid: string }
      bestRepresentation: { pid: string }
    }
  } | null
}

export type FbiWorkFragment = {
  workId: string
  abstract: Array<string> | null
  genreAndForm: Array<string>
  titles: { full: Array<string>; original: Array<string> | null; titlePlusLanguage: string | null }
  creators: Array<{ display: string } | { display: string }>
  materialTypes: Array<{ materialTypeGeneral: { code: GeneralMaterialTypeCodeEnum } }>
  workYear: { year: number | null } | null
  series: Array<{
    seriesId: string | null
    title: string
    numberInSeries: string | null
    isPopular: boolean | null
    readThisFirst: boolean | null
    readThisWhenever: boolean | null
    members: Array<{
      numberInSeries: string | null
      work: { workId: string; titles: { main: Array<string> } }
    }>
  }>
  mainLanguages: Array<{ display: string; iso639Set1: string }>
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
    >
    dbcVerified: Array<
      | { display: string }
      | { display: string }
      | { display: string }
      | { display: string }
      | { display: string }
      | { display: string }
      | { display: string }
      | { display: string }
    >
  }
  fictionNonfiction: { display: string; code: FictionNonfictionCodeEnum } | null
  dk5MainEntry: { display: string; code: string } | null
  relations: {
    hasReview: Array<{ pid: string }>
    hasAdaptation: Array<{
      ownerWork: { workId: string; workTypes: Array<WorkTypeEnum>; titles: { main: Array<string> } }
    }>
  }
  manifestations: {
    all: Array<{
      pid: string
      publisher: Array<string>
      genreAndForm: Array<string>
      source: Array<string>
      titles: { main: Array<string>; original: Array<string> | null }
      creators: Array<{ display: string } | { display: string }>
      contributors: Array<
        | { display: string; roles: Array<{ function: { singular: string } }> }
        | { display: string; roles: Array<{ function: { singular: string } }> }
      >
      materialTypes: Array<{ materialTypeSpecific: { display: string } }>
      accessTypes: Array<{ code: AccessTypeCodeEnum }>
      access: Array<
        | {
            __typename: "AccessUrl"
            origin: string
            url: string
            loginRequired: boolean
            status: LinkStatusEnum
          }
        | { __typename: "DigitalArticleService"; issn: string }
        | { __typename: "Ereol"; origin: string; url: string; canAlwaysBeLoaned: boolean }
        | { __typename: "InfomediaService" }
        | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
        | { __typename: "Publizon" }
        | { __typename: "RetrieverService"; id: string }
      >
      identifiers: Array<{ type: IdentifierTypeEnum; value: string }>
      languages: {
        notes: Array<string> | null
        main: Array<{ display: string; iso639Set1: string }> | null
      } | null
      edition: {
        summary: string
        publicationYear: { display: string; year: number | null } | null
      } | null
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
        >
      }
      fictionNonfiction: { code: FictionNonfictionCodeEnum } | null
      notes: Array<{ display: Array<string> }>
      physicalDescription: { summaryFull: string | null; numberOfPages: number | null } | null
      audience: {
        generalAudience: Array<string>
        ages: Array<{ display: string }>
        childrenOrAdults: Array<{ display: string; code: ChildOrAdultCodeEnum }>
      } | null
      hostPublication: { summary: string } | null
      shelfmark: { postfix: string | null; shelfmark: string } | null
      catalogueCodes: { otherCatalogues: Array<string> }
      contents: Array<{
        heading: string
        type: ContentsEntityEnum
        raw: string | null
        entries: Array<{
          contributors: Array<string> | null
          playingTime: string | null
          title: { display: string }
          creators: {
            persons: Array<{ display: string }> | null
            corporations: Array<{ display: string }> | null
          } | null
          sublevel: Array<{
            contributors: Array<string> | null
            playingTime: string | null
            title: { display: string }
            sublevel: Array<{
              contributors: Array<string> | null
              playingTime: string | null
              title: { display: string }
            }> | null
          }> | null
        }> | null
      }> | null
    }>
    latest: { pid: string }
    bestRepresentation: { pid: string }
  }
}

export type FbiRecordFragment = {
  pid: string
  publisher: Array<string>
  genreAndForm: Array<string>
  source: Array<string>
  titles: { main: Array<string>; original: Array<string> | null }
  creators: Array<{ display: string } | { display: string }>
  contributors: Array<
    | { display: string; roles: Array<{ function: { singular: string } }> }
    | { display: string; roles: Array<{ function: { singular: string } }> }
  >
  materialTypes: Array<{ materialTypeSpecific: { display: string } }>
  accessTypes: Array<{ code: AccessTypeCodeEnum }>
  access: Array<
    | {
        __typename: "AccessUrl"
        origin: string
        url: string
        loginRequired: boolean
        status: LinkStatusEnum
      }
    | { __typename: "DigitalArticleService"; issn: string }
    | { __typename: "Ereol"; origin: string; url: string; canAlwaysBeLoaned: boolean }
    | { __typename: "InfomediaService" }
    | { __typename: "InterLibraryLoan"; loanIsPossible: boolean }
    | { __typename: "Publizon" }
    | { __typename: "RetrieverService"; id: string }
  >
  identifiers: Array<{ type: IdentifierTypeEnum; value: string }>
  languages: {
    notes: Array<string> | null
    main: Array<{ display: string; iso639Set1: string }> | null
  } | null
  edition: {
    summary: string
    publicationYear: { display: string; year: number | null } | null
  } | null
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
    >
  }
  fictionNonfiction: { code: FictionNonfictionCodeEnum } | null
  notes: Array<{ display: Array<string> }>
  physicalDescription: { summaryFull: string | null; numberOfPages: number | null } | null
  audience: {
    generalAudience: Array<string>
    ages: Array<{ display: string }>
    childrenOrAdults: Array<{ display: string; code: ChildOrAdultCodeEnum }>
  } | null
  hostPublication: { summary: string } | null
  shelfmark: { postfix: string | null; shelfmark: string } | null
  catalogueCodes: { otherCatalogues: Array<string> }
  contents: Array<{
    heading: string
    type: ContentsEntityEnum
    raw: string | null
    entries: Array<{
      contributors: Array<string> | null
      playingTime: string | null
      title: { display: string }
      creators: {
        persons: Array<{ display: string }> | null
        corporations: Array<{ display: string }> | null
      } | null
      sublevel: Array<{
        contributors: Array<string> | null
        playingTime: string | null
        title: { display: string }
        sublevel: Array<{
          contributors: Array<string> | null
          playingTime: string | null
          title: { display: string }
        }> | null
      }> | null
    }> | null
  }> | null
}

export class TypedDocumentString<TResult, TVariables>
  extends String
  implements DocumentTypeDecoration<TResult, TVariables>
{
  __apiType?: NonNullable<DocumentTypeDecoration<TResult, TVariables>["__apiType"]>
  private value: string
  public __meta__?: Record<string, any> | undefined

  constructor(value: string, __meta__?: Record<string, any> | undefined) {
    super(value)
    this.value = value
    this.__meta__ = __meta__
  }

  override toString(): string & DocumentTypeDecoration<TResult, TVariables> {
    return this.value
  }
}
export const FbiCoverFragmentDoc = new TypedDocumentString(
  `
    fragment FbiCover on Manifestation {
  pid
  cover {
    xSmall {
      url
    }
    small {
      url
    }
    medium {
      url
    }
    large {
      url
    }
  }
}
    `,
  { fragmentName: "FbiCover" }
) as unknown as TypedDocumentString<FbiCoverFragment, unknown>
export const FbiCatalogueWorkFragmentDoc = new TypedDocumentString(
  `
    fragment FbiCatalogueWork on Work {
  titles {
    full
  }
  creators {
    display
  }
  manifestations {
    all {
      identifiers {
        type
        value
      }
    }
  }
}
    `,
  { fragmentName: "FbiCatalogueWork" }
) as unknown as TypedDocumentString<FbiCatalogueWorkFragment, unknown>
export const FbiRetrieverArticleFragmentDoc = new TypedDocumentString(
  `
    fragment FbiRetrieverArticle on RetrieverResponse {
  error
  article {
    headline
    subHeadline
    publishingDate
    sourceName
    fullTextHtml
  }
}
    `,
  { fragmentName: "FbiRetrieverArticle" }
) as unknown as TypedDocumentString<FbiRetrieverArticleFragment, unknown>
export const FbiReviewFragmentDoc = new TypedDocumentString(
  `
    fragment FbiReview on Manifestation {
  pid
  recordCreationDate
  creators {
    display
  }
  access {
    __typename
    ... on RetrieverService {
      id
    }
    ... on AccessUrl {
      url
      origin
    }
  }
  edition {
    publicationYear {
      display
    }
  }
  hostPublication {
    title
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
    `,
  { fragmentName: "FbiReview" }
) as unknown as TypedDocumentString<FbiReviewFragment, unknown>
export const FbiRecordFragmentDoc = new TypedDocumentString(
  `
    fragment FbiRecord on Manifestation {
  pid
  titles {
    main
    original
  }
  creators {
    display
  }
  contributors {
    display
    roles {
      function {
        singular
      }
    }
  }
  materialTypes {
    materialTypeSpecific {
      display
    }
  }
  accessTypes {
    code
  }
  access {
    __typename
    ... on AccessUrl {
      origin
      url
      loginRequired
      status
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
  identifiers {
    type
    value
  }
  languages {
    main {
      display
      iso639Set1
    }
    notes
  }
  edition {
    summary
    publicationYear {
      display
      year
    }
  }
  publisher
  genreAndForm
  source
  subjects {
    all {
      display
    }
  }
  fictionNonfiction {
    code
  }
  notes {
    display
  }
  physicalDescription {
    summaryFull
    numberOfPages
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
  hostPublication {
    summary
  }
  shelfmark {
    postfix
    shelfmark
  }
  catalogueCodes {
    otherCatalogues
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
        }
        corporations {
          display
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
}
    `,
  { fragmentName: "FbiRecord" }
) as unknown as TypedDocumentString<FbiRecordFragment, unknown>
export const FbiWorkFragmentDoc = new TypedDocumentString(
  `
    fragment FbiWork on Work {
  workId
  titles {
    full
    original
    titlePlusLanguage
  }
  abstract
  creators {
    display
  }
  genreAndForm
  materialTypes {
    materialTypeGeneral {
      code
    }
  }
  workYear {
    year
  }
  series {
    seriesId
    title
    numberInSeries
    isPopular
    readThisFirst
    readThisWhenever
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
  manifestations {
    all {
      ...FbiRecord
    }
    latest {
      pid
    }
    bestRepresentation {
      pid
    }
  }
}
    fragment FbiRecord on Manifestation {
  pid
  titles {
    main
    original
  }
  creators {
    display
  }
  contributors {
    display
    roles {
      function {
        singular
      }
    }
  }
  materialTypes {
    materialTypeSpecific {
      display
    }
  }
  accessTypes {
    code
  }
  access {
    __typename
    ... on AccessUrl {
      origin
      url
      loginRequired
      status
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
  identifiers {
    type
    value
  }
  languages {
    main {
      display
      iso639Set1
    }
    notes
  }
  edition {
    summary
    publicationYear {
      display
      year
    }
  }
  publisher
  genreAndForm
  source
  subjects {
    all {
      display
    }
  }
  fictionNonfiction {
    code
  }
  notes {
    display
  }
  physicalDescription {
    summaryFull
    numberOfPages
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
  hostPublication {
    summary
  }
  shelfmark {
    postfix
    shelfmark
  }
  catalogueCodes {
    otherCatalogues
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
        }
        corporations {
          display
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
}`,
  { fragmentName: "FbiWork" }
) as unknown as TypedDocumentString<FbiWorkFragment, unknown>
export const GetCoversByPidsDocument = new TypedDocumentString(`
    query GetCoversByPids($pids: [String!]!) {
  manifestations(pid: $pids) {
    ...FbiCover
  }
}
    fragment FbiCover on Manifestation {
  pid
  cover {
    xSmall {
      url
    }
    small {
      url
    }
    medium {
      url
    }
    large {
      url
    }
  }
}`) as unknown as TypedDocumentString<GetCoversByPidsQuery, GetCoversByPidsQueryVariables>
export const WorkRecommendationsDocument = new TypedDocumentString(`
    query WorkRecommendations($pid: String!, $limit: Int!) {
  recommend(pid: $pid, limit: $limit) {
    result {
      work {
        workId
      }
    }
  }
}
    `) as unknown as TypedDocumentString<
  WorkRecommendationsQuery,
  WorkRecommendationsQueryVariables
>
export const CatalogueDetailsByIsbnDocument = new TypedDocumentString(`
    query catalogueDetailsByIsbn($cql: String!, $limit: PaginationLimitScalar!) {
  complexSearch(cql: $cql) {
    errorMessage
    works(offset: 0, limit: $limit) {
      ...FbiCatalogueWork
    }
  }
}
    fragment FbiCatalogueWork on Work {
  titles {
    full
  }
  creators {
    display
  }
  manifestations {
    all {
      identifiers {
        type
        value
      }
    }
  }
}`) as unknown as TypedDocumentString<
  CatalogueDetailsByIsbnQuery,
  CatalogueDetailsByIsbnQueryVariables
>
export const ComplexSearchWithPaginationDocument = new TypedDocumentString(`
    query complexSearchWithPagination($cql: String!, $offset: Int!, $limit: PaginationLimitScalar!) {
  complexSearch(cql: $cql) {
    errorMessage
    works(offset: $offset, limit: $limit) {
      workId
    }
  }
}
    `) as unknown as TypedDocumentString<
  ComplexSearchWithPaginationQuery,
  ComplexSearchWithPaginationQueryVariables
>
export const GetRetrieverDocument = new TypedDocumentString(`
    query getRetriever($id: String!) {
  retriever(id: $id) {
    ...FbiRetrieverArticle
  }
}
    fragment FbiRetrieverArticle on RetrieverResponse {
  error
  article {
    headline
    subHeadline
    publishingDate
    sourceName
    fullTextHtml
  }
}`) as unknown as TypedDocumentString<GetRetrieverQuery, GetRetrieverQueryVariables>
export const GetReviewManifestationsDocument = new TypedDocumentString(`
    query getReviewManifestations($pid: [String!]!) {
  manifestations(pid: $pid) {
    ...FbiReview
  }
}
    fragment FbiReview on Manifestation {
  pid
  recordCreationDate
  creators {
    display
  }
  access {
    __typename
    ... on RetrieverService {
      id
    }
    ... on AccessUrl {
      url
      origin
    }
  }
  edition {
    publicationYear {
      display
    }
  }
  hostPublication {
    title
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
}`) as unknown as TypedDocumentString<
  GetReviewManifestationsQuery,
  GetReviewManifestationsQueryVariables
>
export const OpenOrderDocument = new TypedDocumentString(`
    mutation openOrder($input: SubmitOrderInput!) {
  submitOrder(input: $input, dryRun: false) {
    status
  }
}
    `) as unknown as TypedDocumentString<OpenOrderMutation, OpenOrderMutationVariables>
export const PlaceCopyDocument = new TypedDocumentString(`
    mutation placeCopy($input: CopyRequestInput!) {
  elba {
    placeCopyRequest(input: $input) {
      status
    }
  }
}
    `) as unknown as TypedDocumentString<PlaceCopyMutation, PlaceCopyMutationVariables>
export const WorkByIdDocument = new TypedDocumentString(`
    query workById($wid: String!) {
  work(id: $wid) {
    ...FbiWork
  }
}
    fragment FbiWork on Work {
  workId
  titles {
    full
    original
    titlePlusLanguage
  }
  abstract
  creators {
    display
  }
  genreAndForm
  materialTypes {
    materialTypeGeneral {
      code
    }
  }
  workYear {
    year
  }
  series {
    seriesId
    title
    numberInSeries
    isPopular
    readThisFirst
    readThisWhenever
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
  manifestations {
    all {
      ...FbiRecord
    }
    latest {
      pid
    }
    bestRepresentation {
      pid
    }
  }
}
fragment FbiRecord on Manifestation {
  pid
  titles {
    main
    original
  }
  creators {
    display
  }
  contributors {
    display
    roles {
      function {
        singular
      }
    }
  }
  materialTypes {
    materialTypeSpecific {
      display
    }
  }
  accessTypes {
    code
  }
  access {
    __typename
    ... on AccessUrl {
      origin
      url
      loginRequired
      status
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
  identifiers {
    type
    value
  }
  languages {
    main {
      display
      iso639Set1
    }
    notes
  }
  edition {
    summary
    publicationYear {
      display
      year
    }
  }
  publisher
  genreAndForm
  source
  subjects {
    all {
      display
    }
  }
  fictionNonfiction {
    code
  }
  notes {
    display
  }
  physicalDescription {
    summaryFull
    numberOfPages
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
  hostPublication {
    summary
  }
  shelfmark {
    postfix
    shelfmark
  }
  catalogueCodes {
    otherCatalogues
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
        }
        corporations {
          display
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
}`) as unknown as TypedDocumentString<WorkByIdQuery, WorkByIdQueryVariables>
