# Server logging

## Context

Go's server output goes to stdout and on to Loki. Stack traces pointed into
minified chunks, and Loki split every multi-line entry into one entry per line.

## Decision

**Server source maps are always on.** `experimental.serverSourceMaps` builds
them, and `lagoon/start.sh` starts Node with `--enable-source-maps` to read
them; both are needed. They are never served over HTTP. On a production build,
response time did not change and memory rose about 100 MB the first time errors
were mapped, then levelled off.

**In production, Pino writes every log entry as one JSON line.** `register()`
in `instrumentation.ts` routes all `console` methods through Pino, which covers
Next's own output and our code without touching any call. `level` is text,
which Grafana recognises. Next maps stacks only in `util.inspect`, so the `err`
serializer takes its stack from there.

Pino over LogTape or LogLayer: it writes JSON lines with no configuration and
is already one of Next's `serverExternalPackages`. We need neither LogTape's
browser and edge support nor LogLayer's swappable backends.

`next dev` and the test builds keep Next's readable output.

## Consequences

- Function names in a mapped stack stay minified; file and line are right.
- Browser `console` calls are not caught. Browser stacks are covered by
  [ADR 016](./adr-016-browser-source-maps.md).
- How to log: [Logging](../logging.md). How to find it:
  [Grafana lookups](../guides/grafana-lookups.md).
