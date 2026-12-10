/* eslint-disable */
import type { DocumentTypeDecoration } from "@graphql-typed-document-node/core"

/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] }
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> =
  T | { [P in keyof T]?: P extends " $fragmentName" | "__typename" ? T[P] : never }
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
    manifestations: {
      all: Array<{
        pid: string
        titles: { main: Array<string> }
        creators: Array<{ display: string } | { display: string }>
        materialTypes: Array<{ materialTypeSpecific: { display: string } }>
        edition: { publicationYear: { year: number | null } | null } | null
        identifiers: Array<{ type: IdentifierTypeEnum; value: string }>
      }>
    }
  } | null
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
    materialTypes {
      materialTypeGeneral {
        code
      }
    }
    genreAndForm
    workYear {
      year
    }
    manifestations {
      all {
        pid
        titles {
          main
        }
        creators {
          display
        }
        materialTypes {
          materialTypeSpecific {
            display
          }
        }
        edition {
          publicationYear {
            year
          }
        }
        identifiers {
          type
          value
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<WorkByIdQuery, WorkByIdQueryVariables>
