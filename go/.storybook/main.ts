/* eslint-disable no-restricted-properties */
import type { StorybookConfig } from "@storybook/nextjs-vite"
import path from "path"
import { fileURLToPath } from "url"

import { svgrPlugin } from "./svgr.mjs"

// main.ts is loaded as ESM, where __dirname is not defined.
const dirname = path.dirname(fileURLToPath(import.meta.url))

// next/font/google reads its CSS from this module instead of Google Fonts.
process.env.NEXT_FONT_GOOGLE_MOCKED_RESPONSES = path.resolve(dirname, "google-fonts-mock.js")

const config: StorybookConfig = {
  stories: [
    "../components/**/*.stories.@(js|jsx|mjs|ts|tsx)",
    "../app/**/*.stories.@(js|jsx|mjs|ts|tsx)",
  ],
  addons: ["@storybook/addon-links", "@storybook/addon-a11y", "@storybook/addon-docs"],
  framework: {
    name: "@storybook/nextjs-vite",
    // SVG files are React components through SVGR, as in the app.
    options: { image: { excludeFiles: ["**/*.svg"] } },
  },
  env: config => ({
    ...config,
    // Take all values in env that start with NEXT_PUBLIC_ and pass them to the storybook
    ...Object.keys(process.env)
      .filter(key => key.startsWith("NEXT_PUBLIC_"))
      .reduce((state, nextKey) => ({ ...state, [nextKey]: process.env[nextKey] }), {}),
  }),
  staticDirs: ["../public", { from: "./fonts", to: "/storybook-fonts" }],
  // Next.js gives the browser a process object, which Next.js code that
  // stories reach reads as it loads, like next/constants. Vite does not, so
  // the preview defines one before any module runs. Vitest has its own.
  previewHead: head => `${head}<script>window.process ??= { env: {} }</script>`,
  viteFinal: async config => {
    const { mergeConfig } = await import("vite")
    return mergeConfig(config, {
      plugins: [svgrPlugin()],
      // The generated GraphQL clients are outside tsconfig's include, so its
      // paths do not reach their imports.
      resolve: {
        alias: [{ find: /^@\//, replacement: `${path.resolve(dirname, "..")}/` }],
        // One copy of each across the workspace packages, as next.config's
        // aliases make for the app.
        dedupe: ["react", "react-dom", "@tanstack/react-query"],
      },
    })
  },
}
export default config
