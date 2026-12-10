import { municipalityAgencyIdFromUserinfo } from "../../src/entities/userinfo"
import type { ApiConfig } from "../../src/internal/resolveApiConfig"

// Adgangsplatformen's userinfo, asked with the patron's token. Its answer
// holds personal data (a CPR number among it), so only what a caller needs
// leaves this client.
export function createAdgangsplatformenClient(config: ApiConfig) {
  return {
    getMunicipalityAgencyId: async (): Promise<string | null> => {
      const authHeader = await config.getAuthHeader()
      // The base url is the full userinfo url.
      const response = await fetch(config.baseUrl, {
        method: "GET",
        headers: { authorization: authHeader },
      })
      if (!response.ok) {
        throw new Error(`Userinfo failed: ${response.status} ${response.statusText}`)
      }
      return municipalityAgencyIdFromUserinfo(await response.json())
    },
  }
}
