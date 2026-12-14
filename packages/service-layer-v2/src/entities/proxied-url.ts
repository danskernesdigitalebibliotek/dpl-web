import { z } from "zod"

const ProxyUrlResponseSchema = z.object({
  data: z.object({ url: z.string().nullish() }).nullish(),
})

/**
 * dpl-cms' /dpl-url-proxy answer: the url with the library's proxy applied,
 * or the url as it was when the CMS has none for it.
 */
export const proxiedUrlFromDplCms = (response: unknown, url: string): string =>
  ProxyUrlResponseSchema.parse(response).data?.url || url
