import { PublizonIdentifier } from "./ids";

/** What came of asking, in the same shape whichever provider answered. */
export type LoanRequestOutcome =
  | {
      status: "success";
      /**
       * Null for a redeemed offer, which answers with the loan id only, so the
       * expiration date is not known until the loan list is refetched.
       */
      expirationDate: string | null;
    }
  | {
      status: "error";
      /** Publizon's reason for refusing, where it gave one worth showing. */
      publizonErrorCode: number | null;
    };

type ReportOutcome = (outcome: LoanRequestOutcome) => void;

/** Acquiring a digital material - the write-side counterpart to ReaderPlayerState. */
export type LoanRequester = {
  loan: (identifier: PublizonIdentifier, report: ReportOutcome) => void;
  reserve: (identifier: PublizonIdentifier, report: ReportOutcome) => void;
  /** Only Biblio has a redeem step - see ReaderPlayerState.offerId. */
  acceptOffer: (offerId: string, report: ReportOutcome) => void;
  /** True until the request's read-back has landed. */
  isPending: boolean;
};
