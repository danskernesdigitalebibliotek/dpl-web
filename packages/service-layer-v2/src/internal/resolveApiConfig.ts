import type { ApiId, ServiceLayerConfig } from "../types"

// What a hand-written client needs of one backend.
export type ApiConfig = {
  baseUrl: string
  getAuthHeader: () => Promise<string> | string
}

export const resolveApiConfig = (config: ServiceLayerConfig, api: ApiId): ApiConfig => ({
  baseUrl: config.getBaseUrl(api),
  getAuthHeader: () => config.getAuthHeader(api),
})
