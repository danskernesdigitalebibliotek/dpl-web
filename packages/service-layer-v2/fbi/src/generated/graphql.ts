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

export type WorkByIdQueryVariables = Exact<{
  wid: string
}>

export type WorkByIdQuery = {
  work: {
    workId: string
    abstract: Array<string> | null
    genreAndForm: Array<string>
    titles: { full: Array<string>; original: Array<string> | null }
    creators: Array<{ display: string } | { display: string }>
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

export type FbiWorkFragment = {
  workId: string
  abstract: Array<string> | null
  genreAndForm: Array<string>
  titles: { full: Array<string>; original: Array<string> | null }
  creators: Array<{ display: string } | { display: string }>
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
}

export type FbiRecordFragment = {
  pid: string
  titles: { main: Array<string> }
  creators: Array<{ display: string } | { display: string }>
  materialTypes: Array<{ materialTypeSpecific: { display: string } }>
  edition: { publicationYear: { year: number | null } | null } | null
  identifiers: Array<{ type: IdentifierTypeEnum; value: string }>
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
  workId
  titles {
    full
    original
  }
  abstract
  creators {
    display
  }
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
  }
  abstract
  creators {
    display
  }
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
}`) as unknown as TypedDocumentString<WorkByIdQuery, WorkByIdQueryVariables>
