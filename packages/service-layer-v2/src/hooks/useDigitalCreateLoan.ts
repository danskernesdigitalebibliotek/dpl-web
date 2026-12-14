"use client"

import type { UseMutationResult } from "@tanstack/react-query"

import { createDigitalLoan } from "../digital-loans"
import type { DigitalRequestResult } from "../types"
import { type DigitalMutationOptions, useDigitalMutation } from "./internal"

/**
 * Create a digital loan with the library's provider.
 *
 * Biblio can accept the request without creating a loan - an exceeded quota,
 * say - and Publizon refuses with a code, so callers must check
 * `result.failed` and `result.loan` rather than treat a resolved promise as
 * success.
 */
export const useDigitalCreateLoan = (
  options?: DigitalMutationOptions<DigitalRequestResult>
): UseMutationResult<DigitalRequestResult, Error, string> =>
  useDigitalMutation(createDigitalLoan, options)
