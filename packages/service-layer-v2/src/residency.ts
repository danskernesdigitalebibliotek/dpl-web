import { createAdgangsplatformenClient } from "../adgangsplatformen/src/client"
import { resolveApiConfig } from "./internal/resolveApiConfig"
import type { ServiceLayerConfig } from "./types"

/** Whether the user lives in the municipality of the library with this agency id. */
export const getIsResident = async (
  config: ServiceLayerConfig,
  agencyId: string
): Promise<boolean> =>
  (await createAdgangsplatformenClient(
    resolveApiConfig(config, "userinfo")
  ).getMunicipalityAgencyId()) === agencyId
