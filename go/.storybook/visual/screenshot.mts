import {
  type ArgosVitestPluginOptions,
  createArgosScreenshotCommand,
} from "@argos-ci/storybook/vitest-plugin"
import type { Plugin } from "vitest/config"
import type { BrowserCommandContext } from "vitest/node"

// Argos waits for a story's own images and fonts, not for the documents of
// iframes inside it, like the videotool player's poster. Its screenshot
// command is replaced by one that also waits for every iframe with a src to
// load, after Argos has rendered the story for each mode. Listed after
// argosVitestPlugin, whose command it overrides.
const iframeTimeout = 10_000

export const argosScreenshotsAfterIframes = (options: ArgosVitestPluginOptions): Plugin => ({
  name: "argos-screenshots-after-iframes",
  config: () => ({
    test: {
      browser: {
        commands: {
          argosStorybookScreenshot: (
            ctx: BrowserCommandContext,
            ...args: Parameters<ReturnType<typeof createArgosScreenshotCommand>> extends [
              unknown,
              ...infer Rest,
            ]
              ? Rest
              : never
          ) =>
            createArgosScreenshotCommand({
              ...options,
              beforeScreenshot: async () => {
                const frame = await ctx.frame()
                const iframes = await frame.locator("iframe[src]").elementHandles()
                await Promise.all(
                  iframes.map(async iframe => {
                    const child = await iframe.contentFrame()
                    // A new iframe is about:blank until it starts loading its
                    // src. One that never loads, like a lazy one out of view, or
                    // that is removed meanwhile, is left as it is.
                    await child
                      ?.waitForURL(url => url.href !== "about:blank", { timeout: iframeTimeout })
                      .then(() => child.waitForLoadState("load", { timeout: iframeTimeout }))
                      .catch(() => {})
                  })
                )
              },
            })(ctx, ...args),
        },
      },
    },
  }),
})
