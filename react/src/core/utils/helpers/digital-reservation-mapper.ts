import type { DigitalReservation } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import {
  dashboardReadyForPickupApiValueText,
  dashboardReservedApiValueText
} from "../../configuration/api-strings";
import { ReservationType } from "../types/reservation-type";

// service-layer-v2's counterpart of list-mapper's mapDigitalReservationToReservationType,
// which the lists of the other apps still call with service-layer v1 reservations.
export const mapDigitalReservationToReservationType = ({
  provider,
  id,
  materialId,
  createdDate,
  expectedLoanDate,
  offerId,
  offerExpiresAt
}: DigitalReservation): ReservationType => ({
  identifier: materialId,
  faust: null,
  dateOfReservation: createdDate,
  // An offered reservation is waiting to be accepted as a loan, which is what
  // "ready for pickup" means for a digital material. Without an offer the
  // user is still queued.
  state: offerId
    ? dashboardReadyForPickupApiValueText
    : dashboardReservedApiValueText,
  // The offer is what expires - the reservation itself has no end date.
  expiryDate: offerExpiresAt ?? null,
  pickupDeadline: expectedLoanDate,
  // Service layer reservations carry no title. It is resolved from the
  // material metadata by the same HOC that describes digital loans.
  title: null,
  // Only Biblio's reservations are cancelled by their own id; leaving it out
  // is what routes a Publizon one to Publizon, by material identifier, and
  // what the reservation freeze recognises - see isPublizonReservation.
  digitalReservationId: provider === "biblio" ? id : null
});
