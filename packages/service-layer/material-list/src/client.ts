import { getAddItemUrl, getGetListUrl, getRemoveItemUrl } from "./generated/material-list"
import { parseAndMapListIds } from "./mappers/list.mapper"
import type { MaterialListConfig } from "./types"

// The only list the service offers a user.
const LIST_ID = "default"

const API_VERSION = "2"

type RequestOptions = {
  method: "GET" | "PUT" | "DELETE"
  path: string
  allowNotFound?: boolean
}

export function createMaterialListClient(config: MaterialListConfig) {
  const request = async ({ method, path, allowNotFound }: RequestOptions): Promise<Response> => {
    const authHeader = await config.getAuthHeader()
    const response = await fetch(`${config.baseUrl}${path}`, {
      method,
      headers: { authorization: authHeader, "accept-version": API_VERSION },
    })

    if (!response.ok && !(allowNotFound && response.status === 404)) {
      throw new Error(
        `Material list ${method} ${path} failed: ${response.status} ${response.statusText}`
      )
    }
    return response
  }

  return {
    /** The ids of the works on the list, newest first. */
    getIds: async (): Promise<string[]> => {
      const response = await request({ method: "GET", path: getGetListUrl(LIST_ID) })
      return parseAndMapListIds(await response.json())
    },

    // Neither an add (201) nor a remove (204) has a body, so none is read.
    add: async (workId: string): Promise<void> => {
      await request({
        method: "PUT",
        // The generated helpers do not encode path parameters.
        path: getAddItemUrl(LIST_ID, encodeURIComponent(workId)),
      })
    },

    // A 404 means the work is already off the list.
    remove: async (workId: string): Promise<void> => {
      await request({
        method: "DELETE",
        path: getRemoveItemUrl(LIST_ID, encodeURIComponent(workId)),
        allowNotFound: true,
      })
    },
  }
}
