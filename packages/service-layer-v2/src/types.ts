import type {
  LoanProvider as BiblioLoanProvider,
  MaterialType as BiblioMaterialType,
  CanLoanResponseType,
  SampleFormat,
} from "../biblio/src/generated/model"

// Backends this package knows how to talk to. Apps never name these in
// hook calls — only in the resolvers they implement on ServiceLayerConfig.
// "fbiDefault" is FBI's default profile; "userinfo" is Adgangsplatformen's
// full userinfo url; "dplCms" the library's own CMS.
export type ApiId =
  | "fbs"
  | "biblio"
  | "fbi"
  | "fbiGlobal"
  | "fbiDefault"
  | "publizon"
  | "materialList"
  | "dplCms"
  | "userinfo"

// Who lends a library its digital materials. Libraries are moving from
// Publizon to Biblio one at a time, so the host says which one this library
// is on - see getDigitalProvider.
export type DigitalProvider = "biblio" | "publizon"

export type ServiceLayerConfig = {
  getBaseUrl: (api: ApiId) => string
  getAuthHeader: (api: ApiId) => Promise<string> | string
  // Whether the session may call patron-scoped endpoints (patron, loans,
  // reservations, fees). The patron hooks disable themselves when false, so
  // call sites can't forget to guard — sessions without patron access (in GO:
  // Unilogin and anonymous) never fire doomed 401 requests. Public data
  // (material availability) ignores it. Defaults to true when omitted.
  isPatronAuthenticated?: boolean
  // Whether the session may make digital loans through the Biblio adapter. A
  // superset of isPatronAuthenticated: a patron qualifies, and so does a
  // Unilogin user, who runs through Adgangsplatformen (GO's ADR-013) and so
  // holds a real Adgangsplatformen token. The digital hooks gate on this;
  // falls back to isPatronAuthenticated when omitted (the React apps, where a
  // Unilogin user is anonymous). Defaults to true when both are omitted.
  canUseDigitalLoans?: boolean
  // The library's digital lending provider. New loans, reservations and the
  // questions leading up to them (decision, quotas, limits, samples) go to it;
  // what the patron already holds is also read from Publizon on a library that
  // has left it. Resolved per call, like getBaseUrl. Defaults to "biblio".
  getDigitalProvider?: () => DigitalProvider
}

// Who a Publizon reservation notifies. Biblio derives the patron from the
// token and ignores it.
export type ReservationContact = { email?: string; phoneNumber?: string }

// Availability for one edition, summed across the kommune's branches.
// `reservable` is FBS's own verdict and is independent of the counts.
// See docs/go/material-availability.md
export type RecordAvailability = {
  recordId: string
  totalCopies: number
  availableCopies: number
  reservationCount: number
  reservable: boolean
}

export type CreateReservationInput = {
  // More than one record is reserved in parallel: the first copy of any of
  // them fulfils the reservation.
  records: readonly {
    recordId: string
    periodical?: { volume?: string; volumeNumber?: string; volumeYear?: string }
  }[]
  pickupBranchId?: string
  expiryDate?: string
}

// What a patron may change about themselves. Settings left out are kept.
export type PatronChanges = Partial<{
  emailAddress: string
  phoneNumber: string
  receiveEmail: boolean
  receiveSms: boolean
  receivePostalMail: boolean
  pickupBranchId: string
  preferredLanguage: string
}>

// FBS-documented failure codes. Unknown values from the API are coerced to "unknown"
// so callers can render a generic fallback while staying inside the union.
export const RESERVATION_FAILURE_REASONS = [
  "patron_is_blocked",
  "patron_not_found",
  "already_reserved",
  "already_loaned",
  "material_not_loanable",
  "material_not_reservable",
  "material_lost",
  "material_discarded",
  "loaning_profile_not_found",
  "material_not_found",
  "material_part_of_collection",
  "not_reservable",
  "no_reservable_materials",
  "interlibrary_material_not_reservable",
  "previously_loaned_by_homebound_patron",
  "exceeds_max_reservations",
  "unknown",
] as const

export type FailureReason = (typeof RESERVATION_FAILURE_REASONS)[number]

// FBS-documented renewal denial codes. The spec instructs that unrecognized
// values must be treated as "deniedOtherReason", so callers can render a
// generic fallback while staying inside the union.
export const RENEWAL_FAILURE_REASONS = [
  "deniedReserved",
  "deniedMaxRenewalsReached",
  "deniedLoanerIsBlocked",
  "deniedMaterialIsNotLoanable",
  "deniedMaterialIsNotFound",
  "deniedLoanerNotFound",
  "deniedLoaningProfileNotFound",
  "deniedOtherReason",
] as const

export type RenewalFailureReason = (typeof RENEWAL_FAILURE_REASONS)[number]

// The digital entities describe what an app reasons about — a digital loan, a
// reservation, a lending decision — not which service answered. Biblio
// (WeDoBooks) and Publizon are the sources, each a named constructor on the
// same entities rather than a parallel service-prefixed set. "Digital" means
// read or listened to in a reader, as opposed to the physical materials FBS
// lends out.

// A value the adapter's spec closes but the adapter has been seen to break, so
// any other string is passed through - see openStringUnion. The known values come
// from the generated models of the spec and keep their autocomplete.
export type OpenStringUnion<T extends string> = T | (string & {})

// The material type the adapter reports. It has sent types outside its own
// spec (a podcast) - see opensIn for what can be done with each of them.
export type MaterialType = OpenStringUnion<BiblioMaterialType>

// Whether and how a material can be had. A status the adapter adds since is
// passed through and counts as neither available, loanable nor reservable.
export type LoanDecisionStatus = OpenStringUnion<CanLoanResponseType>

// Which licence the loan would be made under: the organization configures a
// prioritized list of providers and the backend reports the one it picked.
// "selection" (Danish blue titles) is bought out and exempt from the quotas,
// so it is the one the UI may call included - see isCostFreeLoan. The rest
// ("click" pay-per-loan, "package" subscription) are ways the LIBRARY pays for
// a loan that still counts against the patron's quota. "free" is not in use
// yet and confirmed only to be quota-exempt, not free to the patron. Any
// licence the adapter adds since is simply not included.
export type LoanProvider = OpenStringUnion<BiblioLoanProvider>

// The file a sample arrives as - an excerpt of an e-book is an EPUB, of an
// audiobook an MP3.
export type DigitalSampleFormat = SampleFormat

// The entities are the domain types: re-exported so this stays the one place
// to import them from.
export type { CreateReservationResult } from "./entities/create-reservation-result/create-reservation-result"
export type { CreateReservationFailed } from "./entities/create-reservation-result/create-reservation-failed"
export type { CreateReservationSuccess } from "./entities/create-reservation-result/create-reservation-success"
export type { DigitalLoan } from "./entities/digital-loan"
export type { DigitalLoanQuota } from "./entities/digital-loan-quota/digital-loan-quota"
export type { DigitalLoanQuotaCombined } from "./entities/digital-loan-quota/digital-loan-quota-combined"
export type { DigitalLoanQuotaSplit } from "./entities/digital-loan-quota/digital-loan-quota-split"
export type { DigitalMaterial } from "./entities/digital-material"
export type { DigitalReservation } from "./entities/digital-reservation"
export type { DigitalReservationLimits } from "./entities/digital-reservation-limits"
export type { DigitalRequestFailed } from "./entities/digital-request-failed"
export type { DigitalSample } from "./entities/digital-sample/digital-sample"
export type { DigitalSampleFile } from "./entities/digital-sample/digital-sample-file"
export type { DigitalSampleInPlayer } from "./entities/digital-sample/digital-sample-in-player"
export type { Fee } from "./entities/fee"
export type {
  BranchHoldings,
  Holdings,
  HoldingsMaterial,
  RecordHoldings,
} from "./entities/holdings"
export type { Loan } from "./entities/loan"
export type {
  DigitalRequestResult,
  LoanDecision,
  LoanRequestResult,
} from "./entities/loan-decision"
export type { MaterialAvailability } from "./entities/material-availability"
export type { Patron } from "./entities/patron"
export type { RecordAvailabilityStatus, RecordsAvailability } from "./entities/records-availability"
export type { ReaderSignInToken } from "./entities/reader-sign-in-token"
export type { RenewedLoan } from "./entities/renewed-loan/renewed-loan"
export type { RenewedLoanFailed } from "./entities/renewed-loan/renewed-loan-failed"
export type { RenewedLoanSuccess } from "./entities/renewed-loan/renewed-loan-success"
export type { Reservation } from "./entities/reservation"
