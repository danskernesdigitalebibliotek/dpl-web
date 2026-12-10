import type { PublizonConfig } from "../../publizon/src"
import type { ServiceLayerConfig } from "../types"

export const resolvePublizonConfig = (config: ServiceLayerConfig): PublizonConfig => ({
  baseUrl: config.getBaseUrl("publizon"),
  getAuthHeader: () => config.getAuthHeader("publizon"),
})
