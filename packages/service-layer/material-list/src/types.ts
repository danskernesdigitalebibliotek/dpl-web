export type MaterialListConfig = {
  baseUrl: string
  getAuthHeader: () => Promise<string> | string
}
