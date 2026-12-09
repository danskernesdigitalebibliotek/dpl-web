import { format, inspect } from "node:util"
import pino, { type DestinationStream, type Logger } from "pino"

// One JSON line per entry, so Loki keeps a multi-line stack trace together.
export function createLogger(destination?: DestinationStream) {
  return pino(
    {
      // pid and hostname add nothing in a container; Lagoon labels the pod.
      base: undefined,
      // console.debug printed before Pino took over, so keep it.
      level: "debug",
      timestamp: pino.stdTimeFunctions.isoTime,
      // Grafana recognises "error", not pino's numeric 50.
      formatters: { level: label => ({ level: label }) },
      // Next source-maps stack traces only in util.inspect, never in err.stack.
      serializers: {
        err: (err: Error) => ({ ...pino.stdSerializers.err(err), stack: inspect(err) }),
      },
    },
    destination
  )
}

export function routeConsoleToLogger(logger: Logger) {
  console.error = (...args: unknown[]) => log(logger, "error", args)
  console.warn = (...args: unknown[]) => log(logger, "warn", args)
  // eslint-disable-next-line no-console
  console.log = (...args: unknown[]) => log(logger, "info", args)
  console.info = (...args: unknown[]) => log(logger, "info", args)
  // eslint-disable-next-line no-console
  console.debug = (...args: unknown[]) => log(logger, "debug", args)
}

function log(logger: Logger, level: "error" | "warn" | "info" | "debug", args: unknown[]) {
  const err = args.find(arg => arg instanceof Error)
  if (!err) {
    logger[level](format(...args))
    return
  }
  // Next prefixes its own error output with "⨯", which says nothing in Loki.
  const rest = args.filter(arg => arg !== err && arg !== "⨯")
  logger[level]({ err }, rest.length ? format(...rest) : err.message)
}
