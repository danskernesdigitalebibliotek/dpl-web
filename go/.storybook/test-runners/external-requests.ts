import type { Page } from "playwright"

// The videotool player, as a Playwright URL glob. It is answered here with an
// empty page: the real one shows its poster or not as fast as videotool
// answers, and a story whose frame has not loaded in a minute fails.
const videoPlayerRequest = "https://*.videotool.dk/**"
const videoPlayerPage = "<!doctype html><title>Video player</title>"

// Stories point APIs at the reserved .example domain (RFC 2606) to have
// unseeded requests fail. They are failed here, in the browser: sent to the
// network, how soon they fail depends on a name lookup, and a story that has
// not seen the failure yet is screenshotted in its waiting state.
const failedRequests = ["https://*.example/**"]

// The current story's requests outside the served Storybook, per page.
const externalRequests = new WeakMap<Page, string[]>()

// Stories may only load the Storybook's own files: anything else makes their
// screenshots depend on another server.
export const blockExternalRequests = async (page: Page) => {
  // The test runner reuses a page for all stories in a file.
  if (!externalRequests.has(page)) {
    const storybookOrigin = new URL(process.env.TARGET_URL as string).origin
    await page.route(
      url => url.origin !== storybookOrigin,
      route => {
        externalRequests.get(page)?.push(route.request().url())
        return route.abort()
      }
    )
    // Registered later, so they handle their requests first.
    await page.route(videoPlayerRequest, route =>
      route.fulfill({ contentType: "text/html", body: videoPlayerPage })
    )
    for (const failedRequest of failedRequests) {
      await page.route(failedRequest, route => route.abort())
    }
  }
  externalRequests.set(page, [])
}

export const assertNoExternalRequests = (page: Page) => {
  const urls = [...new Set(externalRequests.get(page))]
  if (urls.length > 0) {
    throw new Error(`The story loads files from outside the Storybook:\n${urls.join("\n")}`)
  }
}
