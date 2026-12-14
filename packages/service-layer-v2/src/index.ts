// Domain types — what apps reason about.
export type {
  ApiId,
  Patron,
  PatronChanges,
  RecordsAvailability,
  RecordAvailabilityStatus,
  Holdings,
  RecordHoldings,
  BranchHoldings,
  HoldingsMaterial,
  MaterialAvailability,
  RecordAvailability,
  ServiceLayerConfig,
  CreateReservationInput,
  CreateReservationResult,
  CreateReservationSuccess,
  CreateReservationFailed,
  FailureReason,
  Reservation,
  Fee,
  Loan,
  RenewedLoan,
  RenewedLoanSuccess,
  RenewedLoanFailed,
  RenewalFailureReason,
} from "./types"

export { RESERVATION_FAILURE_REASONS, RENEWAL_FAILURE_REASONS } from "./types"

// Entities — domain classes.
export { Work } from "./entities/work"
export type { Adaptation, Catalogue, CodeAndName, WorkId, WorkSeries } from "./entities/work"
export type { LibrarianReview, Review, ReviewLink, ReviewRating } from "./entities/review"
export type { RetrieverArticle, RetrieverError } from "./entities/retriever-article"
export type {
  CopyRequestStatus,
  PlaceCopyResult,
  SubmitOrderResult,
  SubmitOrderStatus,
} from "./entities/order-result"
export type { Cover, Covers } from "./entities/cover"
export type { PlaceCopyInput, SubmitOrderInput } from "./orders"
export { WorkRecord } from "./entities/work-record"
export type {
  ContentsEntry,
  ContentsSection,
  Language,
  Pid,
  RecordAccess,
} from "./entities/work-record"

// React provider — wraps an app subtree and supplies config to the hooks.
export { ServiceLayerProvider, useServiceLayerConfig } from "./context/ServiceLayerContext"

// React hooks — fetch + lifecycle. Require ServiceLayerProvider above in the tree.
export { usePatron } from "./hooks/usePatron"
export { useUpdatePatron } from "./hooks/useUpdatePatron"
export { useMaterialAvailability } from "./hooks/useMaterialAvailability"
export { useRecordsAvailability } from "./hooks/useRecordsAvailability"
export { useHoldings } from "./hooks/useHoldings"
export { useReservations } from "./hooks/useReservations"
export { useCreateReservation } from "./hooks/useCreateReservation"
export { useDeleteReservation } from "./hooks/useDeleteReservation"
export { useLoans } from "./hooks/useLoans"
export { useFees } from "./hooks/useFees"
export { useRenewLoans } from "./hooks/useRenewLoans"
export { useWork } from "./hooks/useWork"
export { useReviews } from "./hooks/useReviews"
export { useRetrieverArticle } from "./hooks/useRetrieverArticle"
export { useSubmitOrder } from "./hooks/useSubmitOrder"
export { usePlaceCopy } from "./hooks/usePlaceCopy"
export { useRecommendedWorkIds } from "./hooks/useRecommendedWorkIds"
export { useSearchWorkIds } from "./hooks/useSearchWorkIds"
export { useCovers } from "./hooks/useCovers"
export { useIsResident } from "./hooks/useIsResident"
export { useIsFavourite } from "./hooks/useIsFavourite"
export { useAddFavourite } from "./hooks/useAddFavourite"
export { useRemoveFavourite } from "./hooks/useRemoveFavourite"
export { useProxiedUrl } from "./hooks/useProxiedUrl"

// queryOptions factories — for prefetchQuery / setQueryData in non-hook contexts.
export { patronQuery } from "./queries/patron"
export { materialAvailabilityQuery, recordsAvailabilityQuery } from "./queries/availability"
export { holdingsQuery } from "./queries/holdings"
export { reservationsQuery } from "./queries/reservations"
export { loansQuery } from "./queries/loans"
export { feesQuery } from "./queries/fees"
export { workQuery } from "./queries/work"
export { reviewsQuery, retrieverArticleQuery } from "./queries/reviews"
export { recommendedWorkIdsQuery, searchWorkIdsQuery } from "./queries/related-works"
export { coversQuery } from "./queries/covers"
export { isResidentQuery } from "./queries/residency"
export { isFavouriteQuery } from "./queries/favourites"
export { proxiedUrlQuery } from "./queries/proxied-url"

// Query keys — for cache mutations (tests, stories, setQueryData).
export { patronQueryKey } from "./queries/patron"
export { materialAvailabilityQueryKey, recordsAvailabilityQueryKey } from "./queries/availability"
export { holdingsQueryKey } from "./queries/holdings"
export { reservationsQueryKey } from "./queries/reservations"
export { loansQueryKey } from "./queries/loans"
export { feesQueryKey } from "./queries/fees"
export { workQueryKey } from "./queries/work"
export { reviewsQueryKey, retrieverArticleQueryKey } from "./queries/reviews"
export { recommendedWorkIdsQueryKey, searchWorkIdsQueryKey } from "./queries/related-works"
export { coversQueryKey } from "./queries/covers"
export { isResidentQueryKey } from "./queries/residency"
export { isFavouriteQueryKey } from "./queries/favourites"
export { proxiedUrlQueryKey } from "./queries/proxied-url"

// Imperative fetchers — for non-react-query contexts (e.g. baking patron name into session).
export { getPatron, updatePatron } from "./patron"
export { getMaterialAvailability, getRecordsAvailability } from "./availability"
export { getHoldings } from "./holdings"
export { createReservation } from "./reservation"
export { getReservations, deleteReservation } from "./reservations"
export { getLoans, renewLoans } from "./loans"
export { getFees } from "./fees"

// Digital lending — Biblio and Publizon, routed by the library's provider (see
// ServiceLayerConfig.getDigitalProvider). Only what the apps consume is exported: hooks, the predicates reading their
// answers, the query keys they invalidate, and the reader's query. The raw
// functions stay internal until something server-side needs them.
export {
  isMaterialAvailable,
  isMaterialLoanable,
  isMaterialReservable,
  isRequestGranted,
} from "./digital-loan-decision"
export { isCostFreeLoan } from "./digital-loans"
export { opensIn } from "./material-type"
export type { OpensInType } from "./material-type"
export { getDigitalLoanQuota } from "./digital-quotas"
export { getDigitalSupportId } from "./digital-support-id"
export { digitalLoanDecisionQueryKey } from "./queries/digital-loan-decision"
export { digitalLoansQueryKey } from "./queries/digital-loans"
export { digitalLoanQuotasQueryKey } from "./queries/digital-quotas"
export { digitalReservationsQueryKey } from "./queries/digital-reservations"
export { readerSignInTokenQuery } from "./queries/reader"
export { useDigitalAcceptOffer } from "./hooks/useDigitalAcceptOffer"
export { useDigitalCreateLoan } from "./hooks/useDigitalCreateLoan"
export { useDigitalCreateReservation } from "./hooks/useDigitalCreateReservation"
export { useDigitalDeleteReservation } from "./hooks/useDigitalDeleteReservation"
export { useDigitalLoanDecision } from "./hooks/useDigitalLoanDecision"
export { useDigitalLoanDecisions } from "./hooks/useDigitalLoanDecisions"
export { useDigitalMaterialHolding } from "./hooks/useDigitalMaterialHolding"
export { useDigitalLoanQuotas } from "./hooks/useDigitalLoanQuotas"
export { useDigitalLoans } from "./hooks/useDigitalLoans"
export { useDigitalQuotas } from "./hooks/useDigitalQuotas"
export { useDigitalMaterial } from "./hooks/useDigitalMaterial"
export { useDigitalReservations } from "./hooks/useDigitalReservations"
export { useDigitalSample } from "./hooks/useDigitalSample"
export { useDigitalSupportId } from "./hooks/useDigitalSupportId"
export type { QuotaUsage } from "./digital-quotas"
export type {
  DigitalProvider,
  DigitalRequestFailed,
  DigitalRequestResult,
  DigitalSampleFile,
  DigitalSampleInPlayer,
  ReservationContact,
  DigitalMaterial,
  MaterialType,
  LoanProvider,
  DigitalLoan,
  DigitalReservation,
  LoanDecision,
  LoanDecisionStatus,
  LoanRequestResult,
  DigitalLoanQuota,
  DigitalLoanQuotaCombined,
  DigitalLoanQuotaSplit,
  DigitalReservationLimits,
  DigitalSample,
  DigitalSampleFormat,
  ReaderSignInToken,
} from "./types"
