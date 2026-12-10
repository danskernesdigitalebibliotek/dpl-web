import { CreateReservationResult } from "../../src/entities/create-reservation-result/create-reservation-result"
import { Fee } from "../../src/entities/fee"
import { Loan } from "../../src/entities/loan"
import { MaterialAvailability } from "../../src/entities/material-availability"
import { Patron } from "../../src/entities/patron"
import { RenewedLoan } from "../../src/entities/renewed-loan/renewed-loan"
import { Reservation } from "../../src/entities/reservation"
import type { CreateReservationInput } from "../../src/types"
import {
  getAddReservationsV2Url,
  getDeleteReservationsUrl,
  getGetFeesV2Url,
  getGetHoldingsLogisticsV1Url,
  getGetLoansV2Url,
  getGetPatronInformationByPatronIdV4Url,
  getGetReservationsV2Url,
  getRenewLoansV2Url,
} from "./generated/fbs"
import type { CreateReservationBatchV2 } from "./generated/model/createReservationBatchV2"
import type { FbsConfig } from "./types"

export function createFbsClient(config: FbsConfig) {
  return {
    getPatron: async (): Promise<Patron | undefined> => {
      const authHeader = await config.getAuthHeader()
      const response = await fetch(`${config.baseUrl}${getGetPatronInformationByPatronIdV4Url()}`, {
        method: "GET",
        headers: { authorization: authHeader },
      })
      if (!response.ok) {
        throw new Error(`FBS getPatron failed: ${response.status} ${response.statusText}`)
      }
      const jsonResponse: unknown = await response.json()
      return Patron.createFromFbs(jsonResponse)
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
        reservations: [
          {
            recordId: input.recordId,
            ...(input.pickupBranchId ? { pickupBranch: input.pickupBranchId } : {}),
            ...(input.expiryDate ? { expiryDate: input.expiryDate } : {}),
          },
        ],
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
