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
  complexSearch: {
    errorMessage: string | null
    works: Array<{
      workId: string
      titles: { full: Array<string> }
      creators: Array<{ display: string } | { display: string }>
    }>
  }
}

export type WorkByIdQueryVariables = Exact<{
  wid: string
}>

export type WorkByIdQuery = {
  work: {
    abstract: Array<string> | null
    genreAndForm: Array<string>
    workId: string
    titles: { original: Array<string> | null; full: Array<string> }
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
    creators: Array<{ display: string } | { display: string }>
  } | null
}

export type FbiWorkFragment = {
  abstract: Array<string> | null
  genreAndForm: Array<string>
  workId: string
  titles: { original: Array<string> | null; full: Array<string> }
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
  creators: Array<{ display: string } | { display: string }>
}

export type FbiRecordFragment = {
  pid: string
  titles: { main: Array<string> }
  creators: Array<{ display: string } | { display: string }>
  materialTypes: Array<{ materialTypeSpecific: { display: string } }>
  edition: { publicationYear: { year: number | null } | null } | null
  identifiers: Array<{ type: IdentifierTypeEnum; value: string }>
}

export type FbiWorkSummaryFragment = {
  workId: string
  titles: { full: Array<string> }
  creators: Array<{ display: string } | { display: string }>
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
export const FbiWorkSummaryFragmentDoc = new TypedDocumentString(
  `
    fragment FbiWorkSummary on Work {
  workId
  titles {
    full
  }
  creators {
    display
  }
}
    `,
  { fragmentName: "FbiWorkSummary" }
) as unknown as TypedDocumentString<FbiWorkSummaryFragment, unknown>
export const FbiRecordFragmentDoc = new TypedDocumentString(
  `
    fragment FbiRecord on Manifestation {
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
    `,
  { fragmentName: "FbiRecord" }
) as unknown as TypedDocumentString<FbiRecordFragment, unknown>
export const FbiWorkFragmentDoc = new TypedDocumentString(
  `
    fragment FbiWork on Work {
  ...FbiWorkSummary
  titles {
    original
  }
  abstract
  genreAndForm
  workYear {
    year
  }
  manifestations {
    all {
      ...FbiRecord
    }
  }
}
    fragment FbiRecord on Manifestation {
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
fragment FbiWorkSummary on Work {
  workId
  titles {
    full
  }
  creators {
    display
  }
}`,
  { fragmentName: "FbiWork" }
) as unknown as TypedDocumentString<FbiWorkFragment, unknown>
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
      ...FbiWorkSummary
    }
  }
}
    fragment FbiWorkSummary on Work {
  workId
  titles {
    full
  }
  creators {
    display
  }
}`) as unknown as TypedDocumentString<
  ComplexSearchWithPaginationQuery,
  ComplexSearchWithPaginationQueryVariables
>
export const WorkByIdDocument = new TypedDocumentString(`
    query workById($wid: String!) {
  work(id: $wid) {
    ...FbiWork
  }
}
    fragment FbiWork on Work {
  ...FbiWorkSummary
  titles {
    original
  }
  abstract
  genreAndForm
  workYear {
    year
  }
  manifestations {
    all {
      ...FbiRecord
    }
  }
}
fragment FbiRecord on Manifestation {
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
fragment FbiWorkSummary on Work {
  workId
  titles {
    full
  }
  creators {
    display
  }
}`) as unknown as TypedDocumentString<WorkByIdQuery, WorkByIdQueryVariables>
