"use client"

import type { UseMutationResult } from "@tanstack/react-query"

import { createDigitalReservation } from "../digital-reservations"
import type { DigitalRequestResult, ReservationContact } from "../types"
import { type DigitalMutationOptions, useDigitalMutation } from "./internal"

// A material id alone does for Biblio; Publizon needs the contact too.
type ReservationRequest = string | { materialId: string; contact?: ReservationContact }

/**
 * Reserve a material with the library's provider.
 *
 * Answers with the same envelope as a loan request: a decision status, and a
 * loan when the material turned out to be available right away - or, from
 * Publizon, a failed result with its code.
 */
export const useDigitalCreateReservation = (
  options?: DigitalMutationOptions<DigitalRequestResult, ReservationRequest>
): UseMutationResult<DigitalRequestResult, Error, ReservationRequest> =>
  useDigitalMutation(
    (config, request: ReservationRequest) =>
      typeof request === "string"
        ? createDigitalReservation(config, request)
        : createDigitalReservation(config, request.materialId, request.contact),
    options
  )
