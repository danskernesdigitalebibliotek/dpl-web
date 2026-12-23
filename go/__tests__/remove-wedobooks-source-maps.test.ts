// @vitest-environment node
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { describe, expect, test } from "vitest"

import { removeWedobooksSourceMaps } from "../scripts/remove-wedobooks-source-maps.mjs"

function staticDir(files: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), "static-"))
  mkdirSync(join(dir, "chunks"))
  for (const [path, content] of Object.entries(files)) writeFileSync(join(dir, path), content)
  return dir
}

const indexMap = (source: string) =>
  JSON.stringify({
    version: 3,
    sections: [{ offset: { line: 0, column: 0 }, map: { sources: [source] } }],
  })

describe("removeWedobooksSourceMaps", () => {
  test("deletes the map holding WeDoBooks and its reference, and leaves the rest", () => {
    const dir = staticDir({
      "chunks/reader.js": "reader()\n//# sourceMappingURL=a1.js.map",
      "chunks/a1.js.map": indexMap("turbopack:///[project]/packages/wedobooks/dist/index.js"),
      "chunks/app.js": "app()\n//# sourceMappingURL=b2.js.map",
      "chunks/b2.js.map": indexMap("turbopack:///[project]/go/components/App.tsx"),
    })

    expect(removeWedobooksSourceMaps(dir)).toEqual([join("chunks", "a1.js.map")])
    expect(existsSync(join(dir, "chunks/a1.js.map"))).toBe(false)
    expect(readFileSync(join(dir, "chunks/reader.js"), "utf8")).toBe("reader()")
    expect(existsSync(join(dir, "chunks/b2.js.map"))).toBe(true)
    expect(readFileSync(join(dir, "chunks/app.js"), "utf8")).toContain("sourceMappingURL=b2.js.map")
  })

  test("fails when no map contains WeDoBooks", () => {
    const dir = staticDir({
      "chunks/b2.js.map": indexMap("turbopack:///[project]/go/components/App.tsx"),
    })

    expect(() => removeWedobooksSourceMaps(dir)).toThrow("contains WeDoBooks")
  })
})
