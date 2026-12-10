import type { MaterialListConfig } from "../../material-list/src"
import type { ServiceLayerConfig } from "../types"

export const resolveMaterialListConfig = (config: ServiceLayerConfig): MaterialListConfig => ({
  baseUrl: config.getBaseUrl("material-list"),
  getAuthHeader: () => config.getAuthHeader("material-list"),
})
