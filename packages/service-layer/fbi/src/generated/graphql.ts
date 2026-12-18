/* eslint-disable */
import type { DocumentTypeDecoration } from "@graphql-typed-document-node/core"

/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] }
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> =
  T | { [P in keyof T]?: P extends " $fragmentName" | "__typename" ? T[P] : never }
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

export type WorksByIdQueryVariables = Exact<{
  ids: Array<string> | string
}>

export type WorksByIdQuery = {
  works: Array<{
    titles: { full: Array<string> }
    creators: Array<{ display: string } | { display: string }>
    manifestations: {
      bestRepresentation: {
        cover: {
          thumbnail: string | null
          xSmall: { url: string | null; width: number | null; height: number | null } | null
          small: { url: string | null; width: number | null; height: number | null } | null
          medium: { url: string | null; width: number | null; height: number | null } | null
          large: { url: string | null; width: number | null; height: number | null } | null
        }
      }
    }
  } | null>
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
export const WorksByIdDocument = new TypedDocumentString(`
    query worksById($ids: [String!]!) {
  works(id: $ids) {
    titles {
      full
    }
    creators {
      display
    }
    manifestations {
      bestRepresentation {
        cover {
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
      }
    }
  }
}
    `) as unknown as TypedDocumentString<WorksByIdQuery, WorksByIdQueryVariables>
