/* eslint-disable */
import * as types from "./graphql"

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
  "query catalogueDetailsByIsbn($cql: String!, $limit: PaginationLimitScalar!) {\n  complexSearch(cql: $cql) {\n    errorMessage\n    works(offset: 0, limit: $limit) {\n      ...FbiCatalogueWork\n    }\n  }\n}\n\nfragment FbiCatalogueWork on Work {\n  titles {\n    full\n  }\n  creators {\n    display\n  }\n  manifestations {\n    all {\n      identifiers {\n        type\n        value\n      }\n    }\n  }\n}": typeof types.CatalogueDetailsByIsbnDocument
  "query complexSearchWithPagination($cql: String!, $offset: Int!, $limit: PaginationLimitScalar!) {\n  complexSearch(cql: $cql) {\n    errorMessage\n    works(offset: $offset, limit: $limit) {\n      ...FbiWorkSummary\n    }\n  }\n}": typeof types.ComplexSearchWithPaginationDocument
  "query workById($wid: String!) {\n  work(id: $wid) {\n    ...FbiWork\n  }\n}\n\nfragment FbiWork on Work {\n  ...FbiWorkSummary\n  titles {\n    original\n  }\n  abstract\n  genreAndForm\n  workYear {\n    year\n  }\n  manifestations {\n    all {\n      ...FbiRecord\n    }\n  }\n}\n\nfragment FbiRecord on Manifestation {\n  pid\n  titles {\n    main\n  }\n  creators {\n    display\n  }\n  materialTypes {\n    materialTypeSpecific {\n      display\n    }\n  }\n  edition {\n    publicationYear {\n      year\n    }\n  }\n  identifiers {\n    type\n    value\n  }\n}": typeof types.WorkByIdDocument
  "fragment FbiWorkSummary on Work {\n  workId\n  titles {\n    full\n  }\n  creators {\n    display\n  }\n}": typeof types.FbiWorkSummaryFragmentDoc
}
const documents: Documents = {
  "query catalogueDetailsByIsbn($cql: String!, $limit: PaginationLimitScalar!) {\n  complexSearch(cql: $cql) {\n    errorMessage\n    works(offset: 0, limit: $limit) {\n      ...FbiCatalogueWork\n    }\n  }\n}\n\nfragment FbiCatalogueWork on Work {\n  titles {\n    full\n  }\n  creators {\n    display\n  }\n  manifestations {\n    all {\n      identifiers {\n        type\n        value\n      }\n    }\n  }\n}":
    types.CatalogueDetailsByIsbnDocument,
  "query complexSearchWithPagination($cql: String!, $offset: Int!, $limit: PaginationLimitScalar!) {\n  complexSearch(cql: $cql) {\n    errorMessage\n    works(offset: $offset, limit: $limit) {\n      ...FbiWorkSummary\n    }\n  }\n}":
    types.ComplexSearchWithPaginationDocument,
  "query workById($wid: String!) {\n  work(id: $wid) {\n    ...FbiWork\n  }\n}\n\nfragment FbiWork on Work {\n  ...FbiWorkSummary\n  titles {\n    original\n  }\n  abstract\n  genreAndForm\n  workYear {\n    year\n  }\n  manifestations {\n    all {\n      ...FbiRecord\n    }\n  }\n}\n\nfragment FbiRecord on Manifestation {\n  pid\n  titles {\n    main\n  }\n  creators {\n    display\n  }\n  materialTypes {\n    materialTypeSpecific {\n      display\n    }\n  }\n  edition {\n    publicationYear {\n      year\n    }\n  }\n  identifiers {\n    type\n    value\n  }\n}":
    types.WorkByIdDocument,
  "fragment FbiWorkSummary on Work {\n  workId\n  titles {\n    full\n  }\n  creators {\n    display\n  }\n}":
    types.FbiWorkSummaryFragmentDoc,
}

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "query catalogueDetailsByIsbn($cql: String!, $limit: PaginationLimitScalar!) {\n  complexSearch(cql: $cql) {\n    errorMessage\n    works(offset: 0, limit: $limit) {\n      ...FbiCatalogueWork\n    }\n  }\n}\n\nfragment FbiCatalogueWork on Work {\n  titles {\n    full\n  }\n  creators {\n    display\n  }\n  manifestations {\n    all {\n      identifiers {\n        type\n        value\n      }\n    }\n  }\n}"
): typeof import("./graphql").CatalogueDetailsByIsbnDocument
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "query complexSearchWithPagination($cql: String!, $offset: Int!, $limit: PaginationLimitScalar!) {\n  complexSearch(cql: $cql) {\n    errorMessage\n    works(offset: $offset, limit: $limit) {\n      ...FbiWorkSummary\n    }\n  }\n}"
): typeof import("./graphql").ComplexSearchWithPaginationDocument
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "query workById($wid: String!) {\n  work(id: $wid) {\n    ...FbiWork\n  }\n}\n\nfragment FbiWork on Work {\n  ...FbiWorkSummary\n  titles {\n    original\n  }\n  abstract\n  genreAndForm\n  workYear {\n    year\n  }\n  manifestations {\n    all {\n      ...FbiRecord\n    }\n  }\n}\n\nfragment FbiRecord on Manifestation {\n  pid\n  titles {\n    main\n  }\n  creators {\n    display\n  }\n  materialTypes {\n    materialTypeSpecific {\n      display\n    }\n  }\n  edition {\n    publicationYear {\n      year\n    }\n  }\n  identifiers {\n    type\n    value\n  }\n}"
): typeof import("./graphql").WorkByIdDocument
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "fragment FbiWorkSummary on Work {\n  workId\n  titles {\n    full\n  }\n  creators {\n    display\n  }\n}"
): typeof import("./graphql").FbiWorkSummaryFragmentDoc

export function graphql(source: string) {
  return (documents as any)[source] ?? {}
}
