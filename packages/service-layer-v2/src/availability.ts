import { createFbsClient } from "../fbs/src"
import { resolveFbsConfig } from "./internal/resolveFbsConfig"
import type { MaterialAvailability, RecordsAvailability, ServiceLayerConfig } from "./types"

export async function getMaterialAvailability(
  config: ServiceLayerConfig,
  recordIds: string[],
  excludeBranchIds: string[] = []
): Promise<MaterialAvailability> {
  const fbs = createFbsClient(resolveFbsConfig(config))
  return fbs.getMaterialAvailability(recordIds, excludeBranchIds)
}

export async function getRecordsAvailability(
  config: ServiceLayerConfig,
  recordIds: string[],
  excludeBranchIds: string[] = []
): Promise<RecordsAvailability> {
  const fbs = createFbsClient(resolveFbsConfig(config))
  return fbs.getRecordsAvailability(recordIds, excludeBranchIds)
}
