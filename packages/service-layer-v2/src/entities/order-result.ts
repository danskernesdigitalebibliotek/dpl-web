import { z } from "zod"

import type {
  CopyRequestStatusEnum,
  OpenOrderMutation,
  PlaceCopyMutation,
  SubmitOrderStatusEnum,
} from "../../fbi/src/generated/graphql"
import type { SchemaAccepts } from "./contract"

/** The status FBI answers an interlibrary loan order with. */
export type SubmitOrderStatus = SubmitOrderStatusEnum

/** The status FBI answers an order for a digital copy with. */
export type CopyRequestStatus = CopyRequestStatusEnum

// Every status of the contract: one it adds stops compiling at the
// SchemaAccepts below, so the lists cannot fall behind a regeneration.
const SUBMIT_ORDER_STATUSES = [
  "AUTHENTICATION_ERROR",
  "BORCHK_USER_BLOCKED_BY_AGENCY",
  "BORCHK_USER_NOT_VERIFIED",
  "BORCHK_USER_NO_LONGER_EXIST_ON_AGENCY",
  "ERROR_MISSING_PINCODE",
  "INVALID_ORDER",
  "NOT_OWNED_ILL_LOC",
  "NOT_OWNED_NO_ILL_LOC",
  "NOT_OWNED_WRONG_ILL_MEDIUMTYPE",
  "NO_SERVICEREQUESTER",
  "ORS_ERROR",
  "OWNED_ACCEPTED",
  "OWNED_OWN_CATALOGUE",
  "OWNED_WRONG_MEDIUMTYPE",
  "SERVICE_UNAVAILABLE",
  "UNKNOWN_ERROR",
  "UNKNOWN_PICKUPAGENCY",
  "UNKNOWN_USER",
] as const satisfies readonly SubmitOrderStatusEnum[]

const COPY_REQUEST_STATUSES = [
  "BORCHK_USER_BLOCKED_BY_AGENCY",
  "BORCHK_USER_NOT_VERIFIED",
  "BORCHK_USER_NO_LONGER_EXIST_ON_AGENCY",
  "ERROR_AGENCY_NOT_SUBSCRIBED",
  "ERROR_INVALID_PICKUP_BRANCH",
  "ERROR_MISSING_CLIENT_CONFIGURATION",
  "ERROR_MISSING_MUNICIPALITYAGENCYID",
  "ERROR_MUNICIPALITYAGENCYID_NOT_FOUND",
  "ERROR_PID_NOT_RESERVABLE",
  "ERROR_UNAUTHENTICATED_USER",
  "INTERNAL_ERROR",
  "OK",
  "UNKNOWN_USER",
] as const satisfies readonly CopyRequestStatusEnum[]

// No status at all is FBI failing to place the order.
const SubmitOrderResponseSchema = z.object({
  submitOrder: z.object({ status: z.enum(SUBMIT_ORDER_STATUSES) }),
})

const PlaceCopyResponseSchema = z.object({
  elba: z.object({ placeCopyRequest: z.object({ status: z.enum(COPY_REQUEST_STATUSES) }) }),
})

type _OpenOrderContract = SchemaAccepts<
  typeof SubmitOrderResponseSchema,
  { submitOrder: NonNullable<OpenOrderMutation["submitOrder"]> }
>
type _PlaceCopyContract = SchemaAccepts<typeof PlaceCopyResponseSchema, PlaceCopyMutation>

/** How FBI answered an interlibrary loan order. */
export type SubmitOrderResult = { readonly status: SubmitOrderStatus }

/** How FBI answered an order for a digital copy. */
export type PlaceCopyResult = { readonly status: CopyRequestStatus }

export const SubmitOrderResult = {
  /** FBI's openOrder answer. */
  createFromFbi(fbiResponse: unknown): SubmitOrderResult {
    return { status: SubmitOrderResponseSchema.parse(fbiResponse).submitOrder.status }
  },
}

export const PlaceCopyResult = {
  /** FBI's placeCopy answer. */
  createFromFbi(fbiResponse: unknown): PlaceCopyResult {
    return { status: PlaceCopyResponseSchema.parse(fbiResponse).elba.placeCopyRequest.status }
  },
}
