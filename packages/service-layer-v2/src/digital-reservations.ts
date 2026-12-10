import { createBiblioClient } from "../biblio/src"
import { createPublizonClient } from "../publizon/src"
import { withCatalogueDetailsForRequest } from "./catalogue"
import { digitalProviderOf, readHoldings } from "./internal/digitalProvider"
import { resolveBiblioConfig } from "./internal/resolveBiblioConfig"
import { resolvePublizonConfig } from "./internal/resolvePublizonConfig"
import type {
  DigitalRequestResult,
  DigitalReservation,
  ReservationContact,
  ServiceLayerConfig,
} from "./types"

// The patron's active reservations with every provider they may hold one
// with - see readHoldings. The cursor is Biblio's; Publizon does not page.
export async function getDigitalReservations(
  config: ServiceLayerConfig
): Promise<{ reservations: DigitalReservation[]; nextCursor?: string }> {
  let nextCursor: string | undefined
  const reservations = await readHoldings(config, {
    biblio: async () => {
      const page = await createBiblioClient(resolveBiblioConfig(config)).getReservations()
      nextCursor = page.nextCursor
      return page.reservations
    },
    publizon: () => createPublizonClient(resolvePublizonConfig(config)).getReservations(),
  })
  return { reservations, nextCursor }
}

// Reserve a material with the library's provider. Answers with the same
// envelope as a loan request: a decision status, and a loan when the material
// turned out to be available. Publizon notifies the patron through `contact`
// and refuses to go on without it; Biblio derives the patron from the token
// and ignores it.
export async function createDigitalReservation(
  config: ServiceLayerConfig,
  materialId: string,
  contact?: ReservationContact
): Promise<DigitalRequestResult> {
  let request: Promise<DigitalRequestResult>
  if (digitalProviderOf(config) === "publizon") {
    if (!contact) {
      throw new Error("A Publizon reservation needs the patron's contact details")
    }
    request = createPublizonClient(resolvePublizonConfig(config)).createReservation(
      materialId,
      contact
    )
  } else {
    request = createBiblioClient(resolveBiblioConfig(config)).createReservation(materialId)
  }
  return withCatalogueDetailsForRequest(config, request, materialId)
}

// Accept a reservation offer as a loan - the Biblio equivalent of redeeming a
// Publizon reservation. Publizon has no explicit redeem step, so a material
// the user holds an offer for must be accepted here rather than borrowed.
export async function acceptDigitalOffer(
  config: ServiceLayerConfig,
  offerId: string
): Promise<{ success: boolean; loanId?: string }> {
  const biblio = createBiblioClient(resolveBiblioConfig(config))
  return biblio.acceptReservationOffer(offerId)
}

/**
 * Cancel a reservation by its own id (Publizon cancels by material id).
 *
 * The adapter answers 200 `{ success: false }` when it removed nothing - an
 * already consumed or expired reservation. Callers report their outcome from
 * the promise, so that is turned into a rejection here.
 */
export async function deleteDigitalReservation(
  config: ServiceLayerConfig,
  reservationId: string
): Promise<void> {
  const biblio = createBiblioClient(resolveBiblioConfig(config))
  const success = await biblio.deleteReservation(reservationId)
  if (!success) {
    throw new Error(`Biblio declined to cancel reservation ${reservationId}`)
  }
}
