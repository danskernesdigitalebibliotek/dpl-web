# Server logging

## Context

Go's server output goes to stdout, and from there to Loki. When a request
failed, the stack trace pointed into minified chunks under `.next/server`, so
we could not see where in our code it happened. Loki also split a multi-line
stack trace into one entry per line, scattered among other requests' logs.

Go had no logger. Next writes its own unhandled errors (`⨯ Error: …`) straight
to `console.error`, and so does our own code.

## Decision

**Server source maps are always on.** `experimental.serverSourceMaps` builds
the maps, and `lagoon/start.sh` starts Node with `--enable-source-maps` to read
them. Both are needed: with only the first, logged stacks still point into the
chunks. There is no switch to turn them off. Production is where we need
readable stacks most. Measured on a production build, response time did not
change, `.next/server` grew from 13 MB to 56 MB, and memory rose by about
100 MB the first time errors were mapped, then levelled off where it did
without maps.

Server maps are never served over HTTP, so this exposes no source. The
WeDoBooks SDK is built minified without its own maps, so a map can only point
into that minified file.

**Production logs are one JSON line per entry, written by Pino.** `register()`
in `instrumentation.ts` replaces `console.error`, `console.warn`,
`console.log`, `console.info` and `console.debug` with Pino calls. That covers
Next's own output and every existing `console` call in one place; a
`console.log` of an array, for one, would otherwise span several lines. Each
line has `level` as text (`"error"`, which Grafana recognises; Pino's default
is the number 50), `time` in ISO 8601, `msg`, and
`err` with the stack. `pid` and `hostname` are left out, since Lagoon already
labels the pod.

Next maps stack traces only when it prints them with `util.inspect`, not in
`err.stack`. So the `err` serializer takes its stack from `util.inspect(err)`.

Pino rather than LogTape or LogLayer: Pino writes JSON lines with no
configuration and is already in Next's built-in `serverExternalPackages`.
LogTape's strength is running in the browser and at the edge too, which this
does not need. LogLayer is a facade for swapping loggers, which we do not plan
to do.

**Only in production.** `next dev` and the test builds keep Next's readable
output and its code frames.

## Consequences

- Function names in a mapped stack are still minified. The file and line are
  right.
- Browser stack traces are not covered by this decision.
- How to find Go errors in Grafana: see
  [Grafana lookups](../guides/grafana-lookups.md).
