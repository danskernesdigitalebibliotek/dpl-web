import { createFbsClient } from "../fbs/src"
import { resolveFbsConfig } from "./internal/resolveFbsConfig"
import type { Patron, PatronChanges, ServiceLayerConfig } from "./types"

export async function getPatron(config: ServiceLayerConfig): Promise<Patron | undefined> {
  const fbs = createFbsClient(resolveFbsConfig(config))
  return fbs.getPatron()
}

export async function updatePatron(
  config: ServiceLayerConfig,
  changes: PatronChanges
): Promise<void> {
  const fbs = createFbsClient(resolveFbsConfig(config))
  return fbs.updatePatron(changes)
}
