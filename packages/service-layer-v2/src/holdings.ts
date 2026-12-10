import { createFbsClient } from "../fbs/src"
import { resolveFbsConfig } from "./internal/resolveFbsConfig"
import type { Holdings, ServiceLayerConfig } from "./types"

export async function getHoldings(
  config: ServiceLayerConfig,
  recordIds: string[],
  excludeBranchIds: string[] = []
): Promise<Holdings> {
  const fbs = createFbsClient(resolveFbsConfig(config))
  return fbs.getHoldings(recordIds, excludeBranchIds)
}
