import { proxiedUrlFromDplCms } from "../../src/entities/proxied-url"
import type { ApiConfig } from "../../src/internal/resolveApiConfig"

// The library's own CMS.
export function createDplCmsClient(config: ApiConfig) {
  return {
    getProxiedUrl: async (url: string): Promise<string> => {
      const authHeader = await config.getAuthHeader()
      const params = new URLSearchParams({ url })
      const response = await fetch(`${config.baseUrl}/dpl-url-proxy?${params}`, {
        method: "GET",
        headers: { authorization: authHeader },
      })
      if (!response.ok) {
        throw new Error(`dpl-cms url proxy failed: ${response.status} ${response.statusText}`)
      }
      return proxiedUrlFromDplCms(await response.json(), url)
    },
  }
}
