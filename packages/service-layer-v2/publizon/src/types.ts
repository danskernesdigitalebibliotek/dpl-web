export type PublizonConfig = {
  baseUrl: string
  getAuthHeader: () => Promise<string> | string
}
