# Logging

Go logs with the plain `console` methods. There is no logger to import.

## Where a log line ends up

It depends on where the code runs, not on the file it is in:

- **On the server, in production:** `register()` in `go/instrumentation.ts`
  routes every `console` method through Pino. Each call becomes one JSON line
  on stdout, which Loki collects. This covers route handlers, server
  components, `"use cache"` functions, `proxy.ts`, and client components while
  they are rendered on the server.
- **In the browser:** nothing is caught. A `console` call in an event handler,
  a `useEffect` or a client component after hydration only shows in the
  browser's devtools, and never reaches Grafana.
- **Locally and in tests** (`next dev`, the test builds): Next's ordinary
  output, with code frames. Pino is not involved.

A `console.log` in a `"use client"` component can run in both places: once in
Node during the server render, which reaches Loki, and again in the browser.

## Which method to use

| To                                     | Use                                 | In Loki       |
| -------------------------------------- | ----------------------------------- | ------------- |
| Report an error                        | `console.error("What failed", err)` | `level=error` |
| Flag something odd that still works    | `console.warn(...)`                 | `level=warn`  |
| Record normal operation                | `console.info(...)`                 | `level=info`  |
| Debug while developing (do not commit) | `console.log(...)`                  | `level=info`  |

- **Pass the `Error` object itself**, not `err.message`. Pino puts it in `err`,
  with a stack source-mapped to the original file and line (`err_stack` in
  Grafana). Any text before it becomes `msg`.
- **`console.debug` reaches Loki too**, at `level=debug`. It is not a dev-only
  level.
- **Objects become text in `msg`**, not separate fields:
  `console.info("Revalidated", { tag: "node:1" })` is found with
  `msg =~ ".*node:1.*"`, not `| tag = "node:1"`.
- ESLint allows `error`, `warn` and `info`. `console.log` and `console.debug`
  need `// eslint-disable-next-line no-console`, a hint that they should not be
  committed.

## Finding a log line

See [Grafana lookups](./guides/grafana-lookups.md#go-server-errors) for the
LogQL queries, and [ADR 015](./architecture/adr-015-server-logging.md) for why
logging works this way.
