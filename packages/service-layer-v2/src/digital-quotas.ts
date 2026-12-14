import { createBiblioClient } from "../biblio/src"
import { createPublizonClient } from "../publizon/src"
import { digitalProviderOf } from "./internal/digitalProvider"
import { resolveBiblioConfig } from "./internal/resolveBiblioConfig"
import { resolvePublizonConfig } from "./internal/resolvePublizonConfig"
import type { DigitalLoanQuota, DigitalReservationLimits, ServiceLayerConfig } from "./types"

// The library's provider's quotas - the ones the patron borrows against.
export async function getDigitalLoanQuotas(
  config: ServiceLayerConfig
): Promise<DigitalLoanQuota[]> {
  if (digitalProviderOf(config) === "publizon") {
    return [await createPublizonClient(resolvePublizonConfig(config)).getLoanQuota()]
  }
  const biblio = createBiblioClient(resolveBiblioConfig(config))
  return biblio.getLoanQuotas()
}

export type QuotaUsage = {
  current: number
  limit: number | undefined
}

/**
 * The user's loan quota for a format.
 *
 * Biblio counts loans two ways and the consumers need different ones: the
 * availability texts talk about loans "this month", the profile page about
 * loans held right now. Organizations either combine e-books and audiobooks
 * or split them per format.
 *
 * Cost-free loans draw on no quota and the adapter's counters already exclude
 * them (confirmed by WeDoBooks). Publizon's subscription loans are subtracted
 * when its quota is read - see DigitalLoanQuota.createFromPublizon - so a
 * Publizon library gets the same numbers through here, under both periods.
 */
export const getDigitalLoanQuota = ({
  quotas,
  format,
  period = "monthly",
}: {
  quotas: DigitalLoanQuota[] | undefined
  format: "ebook" | "audiobook"
  period?: "monthly" | "concurrent"
}): QuotaUsage => {
  // One quota arrives per organization the patron belongs to; in practice
  // that is a single library, so the first is it - several would need a rule
  // from DBC.
  const quota = quotas?.[0]

  if (!quota) {
    return { current: 0, limit: undefined }
  }

  if (quota.splitOnFormat) {
    return period === "concurrent"
      ? {
          current: quota.currentConcurrentLoans[format],
          limit: quota.maxConcurrentLoans[format],
        }
      : {
          current: quota.currentMonthlyLoans[format],
          limit: quota.maxLoans[format],
        }
  }

  return period === "concurrent"
    ? {
        current: quota.currentConcurrentLoans,
        limit: quota.maxConcurrentLoans,
      }
    : {
        current: quota.currentMonthlyLoans,
        limit: quota.maxLoans,
      }
}

export async function getDigitalReservationLimits(
  config: ServiceLayerConfig
): Promise<DigitalReservationLimits | null> {
  if (digitalProviderOf(config) === "publizon") {
    return createPublizonClient(resolvePublizonConfig(config)).getReservationLimits()
  }
  const biblio = createBiblioClient(resolveBiblioConfig(config))
  return biblio.getReservationLimits()
}
