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
export const CatalogueDetailsByIsbnDocument = new TypedDocumentString(`
    query catalogueDetailsByIsbn($cql: String!, $limit: PaginationLimitScalar!) {
  complexSearch(cql: $cql) {
    errorMessage
    works(offset: 0, limit: $limit) {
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
  }
}
    `) as unknown as TypedDocumentString<
  CatalogueDetailsByIsbnQuery,
  CatalogueDetailsByIsbnQueryVariables
>
export const WorkByIdDocument = new TypedDocumentString(`
    query workById($wid: String!) {
  work(id: $wid) {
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
