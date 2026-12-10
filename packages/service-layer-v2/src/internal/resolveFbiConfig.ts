import type { FbiConfig } from "../../fbi/src"
import type { ServiceLayerConfig } from "../types"

// "fbi" is the library's own catalogue; "fbiGlobal" the national one;
// "fbiDefault" FBI's default profile, which covers, recommendations and
// digital copies are asked of.
export const resolveFbiConfig = (
  config: ServiceLayerConfig,
  api: "fbi" | "fbiGlobal" | "fbiDefault" = "fbi"
): FbiConfig => ({
  baseUrl: config.getBaseUrl(api),
  getAuthHeader: () => config.getAuthHeader(api),
})
