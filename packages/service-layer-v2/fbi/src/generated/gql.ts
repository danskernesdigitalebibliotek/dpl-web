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
  "query GetCoversByPids($pids: [String!]!) {\n  manifestations(pid: $pids) {\n    pid\n    cover {\n      xSmall {\n        url\n      }\n      small {\n        url\n      }\n      medium {\n        url\n      }\n      large {\n        url\n      }\n    }\n  }\n}": typeof types.GetCoversByPidsDocument
  "query WorkRecommendations($pid: String!, $limit: Int!) {\n  recommend(pid: $pid, limit: $limit) {\n    result {\n      work {\n        workId\n      }\n    }\n  }\n}": typeof types.WorkRecommendationsDocument
  "query catalogueDetailsByIsbn($cql: String!, $limit: PaginationLimitScalar!) {\n  complexSearch(cql: $cql) {\n    errorMessage\n    works(offset: 0, limit: $limit) {\n      titles {\n        full\n      }\n      creators {\n        display\n      }\n      manifestations {\n        all {\n          identifiers {\n            type\n            value\n          }\n        }\n      }\n    }\n  }\n}": typeof types.CatalogueDetailsByIsbnDocument
  "query complexSearchWithPagination($cql: String!, $offset: Int!, $limit: PaginationLimitScalar!) {\n  complexSearch(cql: $cql) {\n    errorMessage\n    works(offset: $offset, limit: $limit) {\n      workId\n    }\n  }\n}": typeof types.ComplexSearchWithPaginationDocument
  "query getRetriever($id: String!) {\n  retriever(id: $id) {\n    error\n    article {\n      headline\n      subHeadline\n      publishingDate\n      sourceName\n      fullTextHtml\n    }\n  }\n}": typeof types.GetRetrieverDocument
  "query getReviewManifestations($pid: [String!]!) {\n  manifestations(pid: $pid) {\n    pid\n    recordCreationDate\n    creators {\n      display\n    }\n    access {\n      __typename\n      ... on RetrieverService {\n        id\n      }\n      ... on AccessUrl {\n        url\n        origin\n      }\n    }\n    edition {\n      publicationYear {\n        display\n      }\n    }\n    hostPublication {\n      title\n    }\n    dateFirstEdition {\n      display\n    }\n    workYear {\n      display\n    }\n    review {\n      rating\n      reviewByLibrarians {\n        content\n        heading\n        type\n        manifestations {\n          pid\n          titles {\n            main\n          }\n        }\n      }\n    }\n  }\n}": typeof types.GetReviewManifestationsDocument
  "mutation openOrder($input: SubmitOrderInput!) {\n  submitOrder(input: $input, dryRun: false) {\n    status\n  }\n}": typeof types.OpenOrderDocument
  "mutation placeCopy($input: CopyRequestInput!) {\n  elba {\n    placeCopyRequest(input: $input) {\n      status\n    }\n  }\n}": typeof types.PlaceCopyDocument
  "query workById($wid: String!) {\n  work(id: $wid) {\n    workId\n    titles {\n      full\n      original\n      titlePlusLanguage\n    }\n    abstract\n    creators {\n      display\n    }\n    genreAndForm\n    materialTypes {\n      materialTypeGeneral {\n        code\n      }\n    }\n    workYear {\n      year\n    }\n    series {\n      seriesId\n      title\n      numberInSeries\n      isPopular\n      readThisFirst\n      readThisWhenever\n      members(limit: 1000) {\n        numberInSeries\n        work {\n          workId\n          titles {\n            main\n          }\n        }\n      }\n    }\n    mainLanguages {\n      display\n      iso639Set1\n    }\n    subjects {\n      all {\n        display\n      }\n      dbcVerified {\n        display\n      }\n    }\n    fictionNonfiction {\n      display\n      code\n    }\n    dk5MainEntry {\n      display\n      code\n    }\n    relations {\n      hasReview {\n        pid\n      }\n      hasAdaptation {\n        ownerWork {\n          workId\n          workTypes\n          titles {\n            main\n          }\n        }\n      }\n    }\n    manifestations {\n      all {\n        ...FbiRecord\n      }\n      latest {\n        pid\n      }\n      bestRepresentation {\n        pid\n      }\n    }\n  }\n}\n\nfragment FbiRecord on Manifestation {\n  pid\n  titles {\n    main\n    original\n  }\n  creators {\n    display\n  }\n  contributors {\n    display\n    roles {\n      function {\n        singular\n      }\n    }\n  }\n  materialTypes {\n    materialTypeSpecific {\n      display\n    }\n  }\n  accessTypes {\n    code\n  }\n  access {\n    __typename\n    ... on AccessUrl {\n      origin\n      url\n      loginRequired\n      status\n    }\n    ... on RetrieverService {\n      id\n    }\n    ... on InterLibraryLoan {\n      loanIsPossible\n    }\n    ... on Ereol {\n      origin\n      url\n      canAlwaysBeLoaned\n    }\n    ... on DigitalArticleService {\n      issn\n    }\n  }\n  identifiers {\n    type\n    value\n  }\n  languages {\n    main {\n      display\n      iso639Set1\n    }\n    notes\n  }\n  edition {\n    summary\n    publicationYear {\n      display\n      year\n    }\n  }\n  publisher\n  genreAndForm\n  source\n  subjects {\n    all {\n      display\n    }\n  }\n  fictionNonfiction {\n    code\n  }\n  notes {\n    display\n  }\n  physicalDescription {\n    summaryFull\n    numberOfPages\n  }\n  audience {\n    generalAudience\n    ages {\n      display\n    }\n    childrenOrAdults {\n      display\n      code\n    }\n  }\n  hostPublication {\n    summary\n  }\n  shelfmark {\n    postfix\n    shelfmark\n  }\n  catalogueCodes {\n    otherCatalogues\n  }\n  contents {\n    heading\n    type\n    raw\n    entries {\n      title {\n        display\n      }\n      creators {\n        persons {\n          display\n        }\n        corporations {\n          display\n        }\n      }\n      contributors\n      playingTime\n      sublevel {\n        title {\n          display\n        }\n        contributors\n        playingTime\n        sublevel {\n          title {\n            display\n          }\n          contributors\n          playingTime\n        }\n      }\n    }\n  }\n}": typeof types.WorkByIdDocument
}
const documents: Documents = {
  "query GetCoversByPids($pids: [String!]!) {\n  manifestations(pid: $pids) {\n    pid\n    cover {\n      xSmall {\n        url\n      }\n      small {\n        url\n      }\n      medium {\n        url\n      }\n      large {\n        url\n      }\n    }\n  }\n}":
    types.GetCoversByPidsDocument,
  "query WorkRecommendations($pid: String!, $limit: Int!) {\n  recommend(pid: $pid, limit: $limit) {\n    result {\n      work {\n        workId\n      }\n    }\n  }\n}":
    types.WorkRecommendationsDocument,
  "query catalogueDetailsByIsbn($cql: String!, $limit: PaginationLimitScalar!) {\n  complexSearch(cql: $cql) {\n    errorMessage\n    works(offset: 0, limit: $limit) {\n      titles {\n        full\n      }\n      creators {\n        display\n      }\n      manifestations {\n        all {\n          identifiers {\n            type\n            value\n          }\n        }\n      }\n    }\n  }\n}":
    types.CatalogueDetailsByIsbnDocument,
  "query complexSearchWithPagination($cql: String!, $offset: Int!, $limit: PaginationLimitScalar!) {\n  complexSearch(cql: $cql) {\n    errorMessage\n    works(offset: $offset, limit: $limit) {\n      workId\n    }\n  }\n}":
    types.ComplexSearchWithPaginationDocument,
  "query getRetriever($id: String!) {\n  retriever(id: $id) {\n    error\n    article {\n      headline\n      subHeadline\n      publishingDate\n      sourceName\n      fullTextHtml\n    }\n  }\n}":
    types.GetRetrieverDocument,
  "query getReviewManifestations($pid: [String!]!) {\n  manifestations(pid: $pid) {\n    pid\n    recordCreationDate\n    creators {\n      display\n    }\n    access {\n      __typename\n      ... on RetrieverService {\n        id\n      }\n      ... on AccessUrl {\n        url\n        origin\n      }\n    }\n    edition {\n      publicationYear {\n        display\n      }\n    }\n    hostPublication {\n      title\n    }\n    dateFirstEdition {\n      display\n    }\n    workYear {\n      display\n    }\n    review {\n      rating\n      reviewByLibrarians {\n        content\n        heading\n        type\n        manifestations {\n          pid\n          titles {\n            main\n          }\n        }\n      }\n    }\n  }\n}":
    types.GetReviewManifestationsDocument,
  "mutation openOrder($input: SubmitOrderInput!) {\n  submitOrder(input: $input, dryRun: false) {\n    status\n  }\n}":
    types.OpenOrderDocument,
  "mutation placeCopy($input: CopyRequestInput!) {\n  elba {\n    placeCopyRequest(input: $input) {\n      status\n    }\n  }\n}":
    types.PlaceCopyDocument,
  "query workById($wid: String!) {\n  work(id: $wid) {\n    workId\n    titles {\n      full\n      original\n      titlePlusLanguage\n    }\n    abstract\n    creators {\n      display\n    }\n    genreAndForm\n    materialTypes {\n      materialTypeGeneral {\n        code\n      }\n    }\n    workYear {\n      year\n    }\n    series {\n      seriesId\n      title\n      numberInSeries\n      isPopular\n      readThisFirst\n      readThisWhenever\n      members(limit: 1000) {\n        numberInSeries\n        work {\n          workId\n          titles {\n            main\n          }\n        }\n      }\n    }\n    mainLanguages {\n      display\n      iso639Set1\n    }\n    subjects {\n      all {\n        display\n      }\n      dbcVerified {\n        display\n      }\n    }\n    fictionNonfiction {\n      display\n      code\n    }\n    dk5MainEntry {\n      display\n      code\n    }\n    relations {\n      hasReview {\n        pid\n      }\n      hasAdaptation {\n        ownerWork {\n          workId\n          workTypes\n          titles {\n            main\n          }\n        }\n      }\n    }\n    manifestations {\n      all {\n        ...FbiRecord\n      }\n      latest {\n        pid\n      }\n      bestRepresentation {\n        pid\n      }\n    }\n  }\n}\n\nfragment FbiRecord on Manifestation {\n  pid\n  titles {\n    main\n    original\n  }\n  creators {\n    display\n  }\n  contributors {\n    display\n    roles {\n      function {\n        singular\n      }\n    }\n  }\n  materialTypes {\n    materialTypeSpecific {\n      display\n    }\n  }\n  accessTypes {\n    code\n  }\n  access {\n    __typename\n    ... on AccessUrl {\n      origin\n      url\n      loginRequired\n      status\n    }\n    ... on RetrieverService {\n      id\n    }\n    ... on InterLibraryLoan {\n      loanIsPossible\n    }\n    ... on Ereol {\n      origin\n      url\n      canAlwaysBeLoaned\n    }\n    ... on DigitalArticleService {\n      issn\n    }\n  }\n  identifiers {\n    type\n    value\n  }\n  languages {\n    main {\n      display\n      iso639Set1\n    }\n    notes\n  }\n  edition {\n    summary\n    publicationYear {\n      display\n      year\n    }\n  }\n  publisher\n  genreAndForm\n  source\n  subjects {\n    all {\n      display\n    }\n  }\n  fictionNonfiction {\n    code\n  }\n  notes {\n    display\n  }\n  physicalDescription {\n    summaryFull\n    numberOfPages\n  }\n  audience {\n    generalAudience\n    ages {\n      display\n    }\n    childrenOrAdults {\n      display\n      code\n    }\n  }\n  hostPublication {\n    summary\n  }\n  shelfmark {\n    postfix\n    shelfmark\n  }\n  catalogueCodes {\n    otherCatalogues\n  }\n  contents {\n    heading\n    type\n    raw\n    entries {\n      title {\n        display\n      }\n      creators {\n        persons {\n          display\n        }\n        corporations {\n          display\n        }\n      }\n      contributors\n      playingTime\n      sublevel {\n        title {\n          display\n        }\n        contributors\n        playingTime\n        sublevel {\n          title {\n            display\n          }\n          contributors\n          playingTime\n        }\n      }\n    }\n  }\n}":
    types.WorkByIdDocument,
}

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "query GetCoversByPids($pids: [String!]!) {\n  manifestations(pid: $pids) {\n    pid\n    cover {\n      xSmall {\n        url\n      }\n      small {\n        url\n      }\n      medium {\n        url\n      }\n      large {\n        url\n      }\n    }\n  }\n}"
): typeof import("./graphql").GetCoversByPidsDocument
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "query WorkRecommendations($pid: String!, $limit: Int!) {\n  recommend(pid: $pid, limit: $limit) {\n    result {\n      work {\n        workId\n      }\n    }\n  }\n}"
): typeof import("./graphql").WorkRecommendationsDocument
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
  source: "query complexSearchWithPagination($cql: String!, $offset: Int!, $limit: PaginationLimitScalar!) {\n  complexSearch(cql: $cql) {\n    errorMessage\n    works(offset: $offset, limit: $limit) {\n      workId\n    }\n  }\n}"
): typeof import("./graphql").ComplexSearchWithPaginationDocument
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "query getRetriever($id: String!) {\n  retriever(id: $id) {\n    error\n    article {\n      headline\n      subHeadline\n      publishingDate\n      sourceName\n      fullTextHtml\n    }\n  }\n}"
): typeof import("./graphql").GetRetrieverDocument
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "query getReviewManifestations($pid: [String!]!) {\n  manifestations(pid: $pid) {\n    pid\n    recordCreationDate\n    creators {\n      display\n    }\n    access {\n      __typename\n      ... on RetrieverService {\n        id\n      }\n      ... on AccessUrl {\n        url\n        origin\n      }\n    }\n    edition {\n      publicationYear {\n        display\n      }\n    }\n    hostPublication {\n      title\n    }\n    dateFirstEdition {\n      display\n    }\n    workYear {\n      display\n    }\n    review {\n      rating\n      reviewByLibrarians {\n        content\n        heading\n        type\n        manifestations {\n          pid\n          titles {\n            main\n          }\n        }\n      }\n    }\n  }\n}"
): typeof import("./graphql").GetReviewManifestationsDocument
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "mutation openOrder($input: SubmitOrderInput!) {\n  submitOrder(input: $input, dryRun: false) {\n    status\n  }\n}"
): typeof import("./graphql").OpenOrderDocument
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "mutation placeCopy($input: CopyRequestInput!) {\n  elba {\n    placeCopyRequest(input: $input) {\n      status\n    }\n  }\n}"
): typeof import("./graphql").PlaceCopyDocument
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(
  source: "query workById($wid: String!) {\n  work(id: $wid) {\n    workId\n    titles {\n      full\n      original\n      titlePlusLanguage\n    }\n    abstract\n    creators {\n      display\n    }\n    genreAndForm\n    materialTypes {\n      materialTypeGeneral {\n        code\n      }\n    }\n    workYear {\n      year\n    }\n    series {\n      seriesId\n      title\n      numberInSeries\n      isPopular\n      readThisFirst\n      readThisWhenever\n      members(limit: 1000) {\n        numberInSeries\n        work {\n          workId\n          titles {\n            main\n          }\n        }\n      }\n    }\n    mainLanguages {\n      display\n      iso639Set1\n    }\n    subjects {\n      all {\n        display\n      }\n      dbcVerified {\n        display\n      }\n    }\n    fictionNonfiction {\n      display\n      code\n    }\n    dk5MainEntry {\n      display\n      code\n    }\n    relations {\n      hasReview {\n        pid\n      }\n      hasAdaptation {\n        ownerWork {\n          workId\n          workTypes\n          titles {\n            main\n          }\n        }\n      }\n    }\n    manifestations {\n      all {\n        ...FbiRecord\n      }\n      latest {\n        pid\n      }\n      bestRepresentation {\n        pid\n      }\n    }\n  }\n}\n\nfragment FbiRecord on Manifestation {\n  pid\n  titles {\n    main\n    original\n  }\n  creators {\n    display\n  }\n  contributors {\n    display\n    roles {\n      function {\n        singular\n      }\n    }\n  }\n  materialTypes {\n    materialTypeSpecific {\n      display\n    }\n  }\n  accessTypes {\n    code\n  }\n  access {\n    __typename\n    ... on AccessUrl {\n      origin\n      url\n      loginRequired\n      status\n    }\n    ... on RetrieverService {\n      id\n    }\n    ... on InterLibraryLoan {\n      loanIsPossible\n    }\n    ... on Ereol {\n      origin\n      url\n      canAlwaysBeLoaned\n    }\n    ... on DigitalArticleService {\n      issn\n    }\n  }\n  identifiers {\n    type\n    value\n  }\n  languages {\n    main {\n      display\n      iso639Set1\n    }\n    notes\n  }\n  edition {\n    summary\n    publicationYear {\n      display\n      year\n    }\n  }\n  publisher\n  genreAndForm\n  source\n  subjects {\n    all {\n      display\n    }\n  }\n  fictionNonfiction {\n    code\n  }\n  notes {\n    display\n  }\n  physicalDescription {\n    summaryFull\n    numberOfPages\n  }\n  audience {\n    generalAudience\n    ages {\n      display\n    }\n    childrenOrAdults {\n      display\n      code\n    }\n  }\n  hostPublication {\n    summary\n  }\n  shelfmark {\n    postfix\n    shelfmark\n  }\n  catalogueCodes {\n    otherCatalogues\n  }\n  contents {\n    heading\n    type\n    raw\n    entries {\n      title {\n        display\n      }\n      creators {\n        persons {\n          display\n        }\n        corporations {\n          display\n        }\n      }\n      contributors\n      playingTime\n      sublevel {\n        title {\n          display\n        }\n        contributors\n        playingTime\n        sublevel {\n          title {\n            display\n          }\n          contributors\n          playingTime\n        }\n      }\n    }\n  }\n}"
): typeof import("./graphql").WorkByIdDocument

export function graphql(source: string) {
  return (documents as any)[source] ?? {}
}
