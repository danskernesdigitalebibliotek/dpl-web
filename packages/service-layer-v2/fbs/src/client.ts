import { CreateReservationResult } from "../../src/entities/create-reservation-result/create-reservation-result"
import { Fee } from "../../src/entities/fee"
import { Holdings } from "../../src/entities/holdings"
import { Loan } from "../../src/entities/loan"
import { MaterialAvailability } from "../../src/entities/material-availability"
import { Patron, fbsPatronUpdate } from "../../src/entities/patron"
import { RecordsAvailability } from "../../src/entities/records-availability"
import { RenewedLoan } from "../../src/entities/renewed-loan/renewed-loan"
import { Reservation } from "../../src/entities/reservation"
import type { CreateReservationInput, PatronChanges } from "../../src/types"
import {
  getAddReservationsV2Url,
  getDeleteReservationsUrl,
  getGetAvailabilityV3Url,
  getGetFeesV2Url,
  getGetHoldingsLogisticsV1Url,
  getGetLoansV2Url,
  getGetPatronInformationByPatronIdV4Url,
  getGetReservationsV2Url,
  getRenewLoansV2Url,
  getUpdateV8Url,
} from "./generated/fbs"
import type { CreateReservationBatchV2 } from "./generated/model/createReservationBatchV2"
import type { FbsConfig } from "./types"

export function createFbsClient(config: FbsConfig) {
  const getRawPatron = async (): Promise<unknown> => {
    const authHeader = await config.getAuthHeader()
    const response = await fetch(`${config.baseUrl}${getGetPatronInformationByPatronIdV4Url()}`, {
      method: "GET",
      headers: { authorization: authHeader },
    })
    if (!response.ok) {
      throw new Error(`FBS getPatron failed: ${response.status} ${response.statusText}`)
    }
    return response.json()
  }

  return {
    getPatron: async (): Promise<Patron | undefined> => Patron.createFromFbs(await getRawPatron()),

    updatePatron: async (changes: PatronChanges): Promise<void> => {
      // Built from a fresh read so settings this package does not model survive.
      const body = fbsPatronUpdate(await getRawPatron(), changes)
      const authHeader = await config.getAuthHeader()
      const response = await fetch(`${config.baseUrl}${getUpdateV8Url()}`, {
        method: "PUT",
        headers: {
          authorization: authHeader,
          "content-type": "application/json",
        },
        body: JSON.stringify(body),
      })
      if (!response.ok) {
        throw new Error(`FBS updatePatron failed: ${response.status} ${response.statusText}`)
      }
    },

    getRecordsAvailability: async (
      recordIds: string[],
      excludeBranchIds: string[] = []
    ): Promise<RecordsAvailability> => {
      if (recordIds.length === 0) {
        return RecordsAvailability.createFromFbs([])
      }
      const authHeader = await config.getAuthHeader()
      const url = `${config.baseUrl}${getGetAvailabilityV3Url({
        recordid: recordIds,
        ...(excludeBranchIds.length > 0 ? { exclude: excludeBranchIds } : {}),
      })}`
      const response = await fetch(url, {
        method: "GET",
        headers: { authorization: authHeader },
      })
      if (!response.ok) {
        throw new Error(
          `FBS getRecordsAvailability failed: ${response.status} ${response.statusText}`
        )
      }
      const jsonResponse: unknown = await response.json()
      return RecordsAvailability.createFromFbs(jsonResponse)
    },

    getHoldings: async (
      recordIds: string[],
      excludeBranchIds: string[] = []
    ): Promise<Holdings> => {
      if (recordIds.length === 0) {
        return Holdings.createFromFbs([])
      }
      const authHeader = await config.getAuthHeader()
      const url = `${config.baseUrl}${getGetHoldingsLogisticsV1Url({
        recordid: recordIds,
        ...(excludeBranchIds.length > 0 ? { exclude: excludeBranchIds } : {}),
      })}`
      const response = await fetch(url, {
        method: "GET",
        headers: { authorization: authHeader },
      })
      if (!response.ok) {
        throw new Error(`FBS getHoldings failed: ${response.status} ${response.statusText}`)
      }
      const jsonResponse: unknown = await response.json()
      return Holdings.createFromFbs(jsonResponse)
    },

    getMaterialAvailability: async (
      recordIds: string[],
      excludeBranchIds: string[] = []
    ): Promise<MaterialAvailability> => {
      if (recordIds.length === 0) {
        return { totalCopies: 0, reservationCount: 0, records: {} }
      }
      const authHeader = await config.getAuthHeader()
      const url = `${config.baseUrl}${getGetHoldingsLogisticsV1Url({
        recordid: recordIds,
        ...(excludeBranchIds.length > 0 ? { exclude: excludeBranchIds } : {}),
      })}`
      const response = await fetch(url, {
        method: "GET",
        headers: { authorization: authHeader },
      })
      if (!response.ok) {
        throw new Error(
          `FBS getMaterialAvailability failed: ${response.status} ${response.statusText}`
        )
      }
      const jsonResponse: unknown = await response.json()
      return MaterialAvailability.createFromFbsHoldings(jsonResponse)
    },

    createReservation: async (input: CreateReservationInput): Promise<CreateReservationResult> => {
      const authHeader = await config.getAuthHeader()
      const body: CreateReservationBatchV2 = {
        reservations: input.records.map(({ recordId, periodical }) => ({
          recordId,
          ...(input.pickupBranchId ? { pickupBranch: input.pickupBranchId } : {}),
          ...(input.expiryDate ? { expiryDate: input.expiryDate } : {}),
          ...(periodical ? { periodical } : {}),
        })),
        ...(input.records.length > 1 ? { type: "parallel" } : {}),
      }
      const response = await fetch(`${config.baseUrl}${getAddReservationsV2Url()}`, {
        method: "POST",
        headers: {
          authorization: authHeader,
          "content-type": "application/json",
        },
        body: JSON.stringify(body),
      })
      const jsonResponse: unknown = await response.json().catch(() => undefined)

      // FBS may report failures (e.g. already_reserved) with a non-2xx status
      // but a structured body. Map the body first; only throw if it isn't one.
      try {
        return CreateReservationResult.createFromFbsAddReservations(jsonResponse)
      } catch (parseError) {
        if (!response.ok) {
          throw new Error(
            `FBS createReservation failed: ${response.status} ${response.statusText}`,
            { cause: parseError }
          )
        }
        throw parseError
      }
    },

    getReservations: async (): Promise<Reservation[]> => {
      const authHeader = await config.getAuthHeader()
      const response = await fetch(`${config.baseUrl}${getGetReservationsV2Url()}`, {
        method: "GET",
        headers: { authorization: authHeader },
      })
      if (!response.ok) {
        throw new Error(`FBS getReservations failed: ${response.status} ${response.statusText}`)
      }
      const jsonResponse: unknown = await response.json()
      return Reservation.createFromFbsReservations(jsonResponse)
    },

    getFees: async (): Promise<Fee[]> => {
      const authHeader = await config.getAuthHeader()
      // Unpaid fees only; nonpayable ones are included because they are
      // displayed, not paid, through the client systems.
      const url = `${config.baseUrl}${getGetFeesV2Url({
        includepaid: false,
        includenonpayable: true,
      })}`
      const response = await fetch(url, {
        method: "GET",
        headers: { authorization: authHeader },
      })
      if (!response.ok) {
        throw new Error(`FBS getFees failed: ${response.status} ${response.statusText}`)
      }
      const jsonResponse: unknown = await response.json()
      return Fee.createFromFbsFees(jsonResponse)
    },

    getLoans: async (): Promise<Loan[]> => {
      const authHeader = await config.getAuthHeader()
      const response = await fetch(`${config.baseUrl}${getGetLoansV2Url()}`, {
        method: "GET",
        headers: { authorization: authHeader },
      })
      if (!response.ok) {
        throw new Error(`FBS getLoans failed: ${response.status} ${response.statusText}`)
      }
      const jsonResponse: unknown = await response.json()
      return Loan.createFromFbsLoans(jsonResponse)
    },

    renewLoans: async (loanIds: number[]): Promise<RenewedLoan[]> => {
      if (loanIds.length === 0) {
        return []
      }
      const authHeader = await config.getAuthHeader()
      const response = await fetch(`${config.baseUrl}${getRenewLoansV2Url()}`, {
        method: "POST",
        headers: {
          authorization: authHeader,
          "content-type": "application/json",
        },
        body: JSON.stringify(loanIds),
      })
      if (!response.ok) {
        throw new Error(`FBS renewLoans failed: ${response.status} ${response.statusText}`)
      }
      const jsonResponse: unknown = await response.json()
      return RenewedLoan.createFromFbsRenewedLoans(jsonResponse)
    },

    deleteReservation: async (reservationId: number): Promise<void> => {
      const authHeader = await config.getAuthHeader()
      const url = `${config.baseUrl}${getDeleteReservationsUrl({
        reservationid: [reservationId],
      })}`
      const response = await fetch(url, {
        method: "DELETE",
        headers: { authorization: authHeader },
      })
      if (!response.ok) {
        throw new Error(`FBS deleteReservation failed: ${response.status} ${response.statusText}`)
      }
    },
  }
}
