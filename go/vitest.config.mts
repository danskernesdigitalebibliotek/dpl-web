/// reference types="vitest" />
import { argosVitestPlugin } from "@argos-ci/storybook/vitest-plugin"
import env from "@next/env"
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin"
import react from "@vitejs/plugin-react"
import { playwright } from "@vitest/browser-playwright"
import { fileURLToPath } from "node:url"
import { devices } from "playwright"
import tsconfigPaths from "vite-tsconfig-paths"
import { defineConfig } from "vitest/config"

import { svgrPlugin } from "./.storybook/svgr.mjs"
import {
  blockExternalRequests,
  takeExternalRequests,
} from "./.storybook/visual/external-requests.mjs"
import { argosScreenshotsAfterIframes } from "./.storybook/visual/screenshot.mjs"
import { argosUserAgentToken } from "./.storybook/visual/user-agent.mjs"

// @next/env is CJS — named imports fail at runtime even though TS allows them.
// eslint-disable-next-line import-x/no-named-as-default-member
const { loadEnvConfig } = env

loadEnvConfig(process.cwd())

const configDir = fileURLToPath(new URL("./.storybook", import.meta.url))

// Grayscale antialiasing without hinting, as Argos recommends, so text
// renders the same from run to run.
const visualLaunchOptions = {
  args: ["--disable-lcd-text", "--font-render-hinting=none"],
}

const argosOptions = {
  // Screenshot every element in its resting style. Playwright's disabled
  // animations leave one that has not started on its first frame, like
  // ResponsiveDialog's desktop dialog, which mounts only when Argos widens the
  // viewport and so would be captured at opacity 0.
  argosCSS: "*, *::before, *::after { animation: none !important; transition: none !important; }",
}

// Set when the browser runs in the Playwright container.
// eslint-disable-next-line no-restricted-properties
const playwrightServer = process.env.PLAYWRIGHT_SERVER

export default defineConfig({
  test: {
    projects: [
      {
        plugins: [react(), tsconfigPaths(), svgrPlugin()],
        test: {
          name: "unit",
          globals: true,
          environment: "jsdom",
          alias: {
            "@/": fileURLToPath(new URL("./", import.meta.url)),
          },
        },
      },
      {
        plugins: [storybookTest({ configDir })],
        test: {
          name: "storybook",
          setupFiles: ["./.storybook/a11y-setup.ts"],
          browser: {
            enabled: true,
            headless: true,
            // Playwright's default desktop viewport, not Vitest's phone-sized one.
            viewport: { width: 1280, height: 720 },
            provider: playwright(),
            instances: [{ browser: "chromium" }],
          },
        },
      },
      {
        plugins: [
          storybookTest({ configDir, tags: { exclude: ["skip-ui-tests"] } }),
          argosVitestPlugin(argosOptions),
          argosScreenshotsAfterIframes(argosOptions),
        ],
        test: {
          name: "storybook-visual",
          setupFiles: ["./.storybook/visual/setup.ts"],
          // A file's first story also boots the preview and loads its images.
          testTimeout: 60000,
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({
              ...(playwrightServer
                ? {
                    connectOptions: {
                      wsEndpoint: `${playwrightServer}?launch-options=${encodeURIComponent(
                        JSON.stringify(visualLaunchOptions)
                      )}`,
                    },
                  }
                : { launchOptions: visualLaunchOptions }),
              contextOptions: {
                // Playwright can only replace the user agent, so extend its
                // Chrome one.
                userAgent: `${devices["Desktop Chrome"].userAgent} ${argosUserAgentToken}`,
              },
            }),
            instances: [{ browser: "chromium" }],
            commands: { blockExternalRequests, takeExternalRequests },
          },
        },
      },
    ],
  },
})
