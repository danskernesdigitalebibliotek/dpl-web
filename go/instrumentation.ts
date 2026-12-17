import { validateAllEnvs } from "@/lib/config/env"

export async function register() {
  // Validate environment variables once, when the server starts.
  validateAllEnvs()

  // Production logs go to Loki, which needs one JSON line per entry. Dev and
  // test keep Next's readable output.
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.NODE_ENV === "production") {
    const { createLogger, routeConsoleToLogger } = await import("@/lib/helpers/server-logging")
    routeConsoleToLogger(createLogger())
  }
}
