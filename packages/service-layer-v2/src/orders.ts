import { createFbiClient } from "../fbi/src"
import type { PlaceCopyResult, SubmitOrderResult } from "./entities/order-result"
import { resolveFbiConfig } from "./internal/resolveFbiConfig"
import type { ServiceLayerConfig } from "./types"

/** An interlibrary loan order for one of these records, for the user named. */
export type SubmitOrderInput = {
  pids: string[]
  pickUpBranch: string
  /** When the order lapses, an ISO 8601 date-time. */
  expires: string
  userId: string
  userName?: string
  userMail?: string
}

/** An order for a digital copy of an article, sent to this address. */
export type PlaceCopyInput = { pid: string; userMail: string }

export const submitOrder = (
  config: ServiceLayerConfig,
  { pids, pickUpBranch, expires, userId, userName, userMail }: SubmitOrderInput
): Promise<SubmitOrderResult> =>
  createFbiClient(resolveFbiConfig(config, "fbiGlobal")).submitOrder({
    pids,
    pickUpBranch,
    expires,
    userParameters: { userId, userName, userMail },
  })

export const placeCopy = (
  config: ServiceLayerConfig,
  input: PlaceCopyInput
): Promise<PlaceCopyResult> =>
  createFbiClient(resolveFbiConfig(config, "fbiDefault")).placeCopy(input)
