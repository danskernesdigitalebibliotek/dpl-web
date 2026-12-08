import { readdirSync } from "node:fs"
import { describe, expect, it } from "vitest"

import icons from "@/components/shared/icon/icons"

describe("icons", () => {
  it("has every icon in public/icons", () => {
    const files = readdirSync("public/icons")
      .filter(file => file.endsWith(".svg"))
      .map(file => file.replace(/\.svg$/, ""))

    expect(Object.keys(icons).sort()).toEqual(files.sort())
  })
})
