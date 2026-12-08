// @vitest-environment node
import { describe, expect, test } from "vitest"

import { createLogger, routeConsoleToLogger } from "@/lib/helpers/server-logging"

function captureConsole(call: () => void) {
  const lines: string[] = []
  const { error, warn, log, info, debug } = console
  routeConsoleToLogger(createLogger({ write: (line: string) => lines.push(line) }))
  try {
    call()
  } finally {
    Object.assign(console, { error, warn, log, info, debug })
  }
  return lines.map(line => {
    expect(line.trimEnd()).not.toContain("\n")
    return JSON.parse(line)
  })
}

describe("routeConsoleToLogger", () => {
  test("logs a plain message as one JSON line", () => {
    const [entry] = captureConsole(() => console.warn("Cache miss for %s", "node:1"))

    expect(entry).toEqual({ level: "warn", time: expect.any(String), msg: "Cache miss for node:1" })
    expect(new Date(entry.time).toISOString()).toBe(entry.time)
  })

  test("keeps an object printed by console.log on one line", () => {
    const cacheTags = Array.from({ length: 20 }, (_, i) => `node:${i}`)
    // eslint-disable-next-line no-console
    const [entry] = captureConsole(() => console.log("Storing cacheTags", cacheTags))

    expect(entry.level).toBe("info")
    expect(entry.msg).toContain("'node:19'")
  })

  test("keeps the stack of an error passed after a message", () => {
    const error = new Error("Failed to fetch data from DPL CMS")
    // Stands in for Next, which source-maps stacks only through util.inspect.
    Object.assign(error, { [Symbol.for("nodejs.util.inspect.custom")]: () => "mapped stack" })
    const [entry] = captureConsole(() => console.error("Could not load library token.", error))

    expect(entry.level).toBe("error")
    expect(entry.msg).toBe("Could not load library token.")
    expect(entry.err.message).toBe("Failed to fetch data from DPL CMS")
    expect(entry.err.stack).toBe("mapped stack")
  })

  test("uses the error message when Next logs an error under its ⨯ marker, cause included", () => {
    const error = new Error("Outer", { cause: new Error("Inner") })
    const [entry] = captureConsole(() => console.error("⨯", error))

    expect(entry.msg).toBe("Outer")
    expect(entry.err.stack).toContain("[cause]: Error: Inner")
  })
})
