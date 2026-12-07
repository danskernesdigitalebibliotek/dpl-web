import svgrLoader from "@svgr/webpack"
import { readFile } from "node:fs/promises"
import type { Plugin } from "vite"

// SVG files import as React components through the @svgr/webpack loader the
// app's Turbopack rule uses, called with the little of a loader's context it
// reads.
export const svgrPlugin = (): Plugin => ({
  name: "svgr",
  enforce: "pre",
  async load(id) {
    const path = id.split("?")[0]
    if (!path.endsWith(".svg")) {
      return null
    }
    const svg = await readFile(path, "utf8")
    return new Promise<string>((resolve, reject) => {
      const context = {
        async: () => (error: Error | null, code?: string) =>
          error ? reject(error) : resolve(code ?? ""),
        getOptions: () => ({}),
        resourcePath: path,
      }
      ;(svgrLoader as unknown as (this: typeof context, svg: string) => void).call(context, svg)
    })
  },
})
