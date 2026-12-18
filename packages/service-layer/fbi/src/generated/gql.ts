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
  "query catalogueDetailsByIsbn($cql: String!, $limit: PaginationLimitScalar!) {\n  complexSearch(cql: $cql) {\n    errorMessage\n    works(offset: 0, limit: $limit) {\n      titles {\n        full\n      }\n      creators {\n        display\n      }\n      manifestations {\n        all {\n          identifiers {\n            type\n            value\n          }\n        }\n      }\n    }\n  }\n}": typeof types.CatalogueDetailsByIsbnDocument
  "query worksById($ids: [String!]!) {\n  works(id: $ids) {\n    titles {\n      full\n    }\n    creators {\n      display\n    }\n    manifestations {\n      bestRepresentation {\n        cover {\n          thumbnail\n          xSmall {\n            url\n            width\n            height\n          }\n          small {\n            url\n            width\n            height\n          }\n          medium {\n            url\n            width\n            height\n          }\n          large {\n            url\n            width\n            height\n          }\n        }\n      }\n    }\n  }\n}": typeof types.WorksByIdDocument
}
const documents: Documents = {
  "query catalogueDetailsByIsbn($cql: String!, $limit: PaginationLimitScalar!) {\n  complexSearch(cql: $cql) {\n    errorMessage\n    works(offset: 0, limit: $limit) {\n      titles {\n        full\n      }\n      creators {\n        display\n      }\n      manifestations {\n        all {\n          identifiers {\n            type\n            value\n          }\n        }\n      }\n    }\n  }\n}":
    types.CatalogueDetailsByIsbnDocument,
  "query worksById($ids: [String!]!) {\n  works(id: $ids) {\n    titles {\n      full\n    }\n    creators {\n      display\n    }\n    manifestations {\n      bestRepresentation {\n        cover {\n          thumbnail\n          xSmall {\n            url\n            width\n            height\n          }\n          small {\n            url\n            width\n            height\n          }\n          medium {\n            url\n            width\n            height\n          }\n          large {\n            url\n            width\n            height\n          }\n        }\n      }\n    }\n  }\n}":
    types.WorksByIdDocument,
}

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "query catalogueDetailsByIsbn($cql: String!, $limit: PaginationLimitScalar!) {\n  complexSearch(cql: $cql) {\n    errorMessage\n    works(offset: 0, limit: $limit) {\n      titles {\n        full\n      }\n      creators {\n        display\n      }\n      manifestations {\n        all {\n          identifiers {\n            type\n            value\n          }\n        }\n      }\n    }\n  }\n}"
): typeof import("./graphql").CatalogueDetailsByIsbnDocument
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "query worksById($ids: [String!]!) {\n  works(id: $ids) {\n    titles {\n      full\n    }\n    creators {\n      display\n    }\n    manifestations {\n      bestRepresentation {\n        cover {\n          thumbnail\n          xSmall {\n            url\n            width\n            height\n          }\n          small {\n            url\n            width\n            height\n          }\n          medium {\n            url\n            width\n            height\n          }\n          large {\n            url\n            width\n            height\n          }\n        }\n      }\n    }\n  }\n}"
): typeof import("./graphql").WorksByIdDocument

export function graphql(source: string) {
  return (documents as any)[source] ?? {}
}
