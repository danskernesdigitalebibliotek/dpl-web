import type { FbiConfig } from "../../fbi/src"
import type { ServiceLayerConfig } from "../types"

// "fbi" is the library's own catalogue; "fbiGlobal" the national one.
export const resolveFbiConfig = (
  config: ServiceLayerConfig,
  api: "fbi" | "fbiGlobal" = "fbi"
): FbiConfig => ({
  baseUrl: config.getBaseUrl(api),
  getAuthHeader: () => config.getAuthHeader(api),
})
