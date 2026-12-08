import type { BrowserContext, Page } from "playwright"

// Requests outside the Storybook that stories may make, as Playwright URL
// globs.
const allowedRequests = [
  // Reserved for examples (RFC 2606), so no server answers: stories point APIs
  // here to have unseeded requests fail.
  "https://*.example/**",
  // The videotool player and the CDNs it loads from, which render the same from
  // run to run.
  "https://*.videotool.dk/**",
]

// The current story's requests outside the served Storybook, per browser
// context.
const externalRequests = new WeakMap<BrowserContext, string[]>()

// Stories may only load the Storybook's own files: anything else makes their
// screenshots depend on another server.
// Routed on the context, as the stories' requests pass through Vitest's
// service worker, whose requests the page's routes do not see.
export const blockExternalRequests = async ({
  page,
  context,
}: {
  page: Page
  context: BrowserContext
}) => {
  // Vitest reuses a context for the stories of a file and the files after it.
  if (!externalRequests.has(context)) {
    externalRequests.set(context, [])
    const storybookOrigin = new URL(page.url()).origin
    await context.route(
      url => url.origin !== storybookOrigin,
      route => {
        externalRequests.get(context)?.push(route.request().url())
        return route.abort()
      }
    )
    // Registered later, so they handle their requests first.
    for (const allowedRequest of allowedRequests) {
      await context.route(allowedRequest, route => route.continue())
    }
  }
}

// The requests since the last call, which the caller reports for its story.
export const takeExternalRequests = async ({ context }: { context: BrowserContext }) => {
  const urls = [...new Set(externalRequests.get(context))]
  externalRequests.set(context, [])
  return urls
}
