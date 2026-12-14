import { describe, expect, it } from "vitest"

import { proxiedUrlFromDplCms } from "./proxied-url"

describe("proxiedUrlFromDplCms", () => {
  it("reads the proxied url", () => {
    expect(proxiedUrlFromDplCms({ data: { url: "https://proxy.dk/?u=a" } }, "https://a.dk")).toBe(
      "https://proxy.dk/?u=a"
    )
  })

  it("keeps the url when the CMS has no proxy for it", () => {
    expect(proxiedUrlFromDplCms({ data: {} }, "https://a.dk")).toBe("https://a.dk")
  })
})
