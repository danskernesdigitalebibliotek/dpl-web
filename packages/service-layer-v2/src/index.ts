// Domain types — what apps reason about.
export type {
  ApiId,
  Patron,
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
export { Work, WorkSummary } from "./entities/work"
export type { WorkId } from "./entities/work"
export { WorkRecord } from "./entities/work-record"
export type { Pid } from "./entities/work-record"

// React provider — wraps an app subtree and supplies config to the hooks.
export { ServiceLayerProvider, useServiceLayerConfig } from "./context/ServiceLayerContext"

// React hooks — fetch + lifecycle. Require ServiceLayerProvider above in the tree.
export { usePatron } from "./hooks/usePatron"
export { useMaterialAvailability } from "./hooks/useMaterialAvailability"
export { useReservations } from "./hooks/useReservations"
export { useCreateReservation } from "./hooks/useCreateReservation"
export { useDeleteReservation } from "./hooks/useDeleteReservation"
export { useLoans } from "./hooks/useLoans"
export { useFees } from "./hooks/useFees"
export { useRenewLoans } from "./hooks/useRenewLoans"
export { useWork } from "./hooks/useWork"
export { useSearchWorks } from "./hooks/useSearchWorks"

// queryOptions factories — for prefetchQuery / setQueryData in non-hook contexts.
export { patronQuery } from "./queries/patron"
export { materialAvailabilityQuery } from "./queries/availability"
export { reservationsQuery } from "./queries/reservations"
export { loansQuery } from "./queries/loans"
export { feesQuery } from "./queries/fees"
export { workQuery } from "./queries/work"
export { searchWorksQuery } from "./queries/search-works"

// Query keys — for cache mutations (tests, stories, setQueryData).
export { patronQueryKey } from "./queries/patron"
export { materialAvailabilityQueryKey } from "./queries/availability"
export { reservationsQueryKey } from "./queries/reservations"
export { loansQueryKey } from "./queries/loans"
export { feesQueryKey } from "./queries/fees"
export { workQueryKey } from "./queries/work"
export { searchWorksQueryKey } from "./queries/search-works"

// Imperative fetchers — for non-react-query contexts (e.g. baking patron name into session).
export { getPatron } from "./patron"
export { getMaterialAvailability } from "./availability"
export { createReservation } from "./reservation"
export { getReservations, deleteReservation } from "./reservations"
export { getLoans, renewLoans } from "./loans"
export { getFees } from "./fees"

// Biblio adapter — the digital-materials provider behind the CMS feature flag.
// Only what the apps consume is exported: hooks, the predicates reading their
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
  DigitalMaterial,
  MaterialType,
  LoanProvider,
  DigitalLoan,
  DigitalReservation,
  LoanDecision,
  LoanDecisionStatus,
  LoanRequestResult,
  DigitalLoanQuota,
  DigitalReservationLimits,
  DigitalSample,
  DigitalSampleFormat,
  ReaderSignInToken,
} from "./types"
