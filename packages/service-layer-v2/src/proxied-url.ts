import { createDplCmsClient } from "../dpl-cms/src/client"
import { resolveApiConfig } from "./internal/resolveApiConfig"
import type { ServiceLayerConfig } from "./types"

/** The url to send the user to: through the library's proxy where it has one for it. */
export const getProxiedUrl = (config: ServiceLayerConfig, url: string): Promise<string> =>
  createDplCmsClient(resolveApiConfig(config, "dplCms")).getProxiedUrl(url)
