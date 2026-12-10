// The material-list API keeps a patron's lists, the favourites among them.
// Three calls without bodies, so a small fetch client rather than a generated
// one - see /schemas/openapi/material-list.yaml.
import type { ApiConfig } from "../../src/internal/resolveApiConfig"

// The patron's favourites.
const LIST_ID = "default"

export function createMaterialListClient(config: ApiConfig) {
  const request = async (method: "HEAD" | "PUT" | "DELETE", itemId: string) => {
    const authHeader = await config.getAuthHeader()
    const url = `${config.baseUrl}/list/${LIST_ID}/${encodeURIComponent(itemId)}`
    return fetch(url, {
      method,
      // The version React's client asks for; the paths are the same in both.
      headers: { authorization: authHeader, "Accept-Version": "2" },
    })
  }

  const failed = (operation: string, response: Response) =>
    new Error(`Material list ${operation} failed: ${response.status} ${response.statusText}`)

  return {
    hasItem: async (itemId: string): Promise<boolean> => {
      const response = await request("HEAD", itemId)
      // 404 is the API's way of saying the item is not on the list.
      if (response.status === 404) return false
      if (!response.ok) throw failed("hasItem", response)
      return true
    },

    addItem: async (itemId: string): Promise<void> => {
      const response = await request("PUT", itemId)
      if (!response.ok) throw failed("addItem", response)
    },

    removeItem: async (itemId: string): Promise<void> => {
      const response = await request("DELETE", itemId)
      if (!response.ok) throw failed("removeItem", response)
    },
  }
}
